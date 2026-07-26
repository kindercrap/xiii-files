from __future__ import annotations

import importlib.util
import json
from pathlib import Path
from typing import Any


SITE = Path(__file__).resolve().parents[1]
ROOT = SITE.parent
SOURCE = ROOT / "ldplayer-btc-export-2026-07-24"
TABLES = SOURCE / "config-data-extracted" / "textassets"


def load_decoder():
    spec = importlib.util.spec_from_file_location("btc_decoder", ROOT / "decode-game-table.py")
    if spec is None or spec.loader is None:
        raise RuntimeError("Could not load game-table decoder")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


decoder = load_decoder()


def decoded_records(name: str) -> list[dict[str, Any]]:
    return json.loads((SOURCE / name).read_text(encoding="utf-8"))["records"]


def field_values(value: Any) -> list[str]:
    if value is None:
        return []
    return [str(item) for item in value] if isinstance(value, list) else [str(value)]


def raw_length_fields(data: bytes, wanted_field: int) -> dict[str, list[bytes]]:
    output: dict[str, list[bytes]] = {}
    offset = 0
    while offset < len(data):
        key_length, offset = decoder.read_varint(data, offset)
        key = data[offset : offset + key_length].decode("utf-8")
        offset += key_length
        message_length = int.from_bytes(data[offset : offset + 2], "big")
        offset += 2
        message = data[offset : offset + message_length]
        offset += message_length
        values: list[bytes] = []
        cursor = 0
        while cursor < len(message):
            tag, cursor = decoder.read_varint(message, cursor)
            field, wire = tag >> 3, tag & 7
            if wire == 0:
                _, cursor = decoder.read_varint(message, cursor)
            elif wire == 1:
                cursor += 8
            elif wire == 2:
                length, cursor = decoder.read_varint(message, cursor)
                raw = message[cursor : cursor + length]
                cursor += length
                if field == wanted_field:
                    values.append(raw)
            elif wire == 5:
                cursor += 4
            else:
                raise ValueError(f"Unsupported protobuf wire type {wire}")
        output[key] = values
    return output


def packed_varints(raw: bytes) -> list[int]:
    values: list[int] = []
    cursor = 0
    while cursor < len(raw):
        value, cursor = decoder.read_varint(raw, cursor)
        values.append(value)
    return values


translations = {record["key"]: record["fields"].get("2", record["key"]) for record in decoded_records("decoded-00155_TranslateForMultiEN.json")}
items = {record["key"]: record for record in decoded_records("decoded-00241_Item.json")}
collections = decoded_records("decoded-00198_CGCollection.json")
levels = decoded_records("decoded-00015_CGCollectionEffectLevel.json")
raw_costs = raw_length_fields((TABLES / "00015_CGCollectionEffectLevel.bin").read_bytes(), 5)

_, attr_records = decoder.parse_table((TABLES / "00236_AttrEffect.bin").read_bytes())
attrs = {record["key"]: record["fields"] for record in attr_records}
levels_by_scene: dict[str, list[dict[str, Any]]] = {}
for record in levels:
    levels_by_scene.setdefault(str(record["fields"].get("9", "")), []).append(record)

RANKS = ["N", "N+", "R", "R+", "SR", "SR+", "SSR", "SSR+", "UR", "UR+", "LR"]
STAT_NAMES = {"AtkFixed": "ATK", "DefFixed": "DEF", "HpFixed": "HP"}
CP_WEIGHTS = {"ATK": 1.1, "DEF": 1.3, "HP": 0.07}
ITEM_LABELS = {
    "20278": "Scene Score",
    "20336": "Rare Scene Score",
    "20337": "No Org Scene Score",
    "20338": "CCG Scene Score",
    "20339": "Aogiri Scene Score",
    "20340": "Anteiku Scene Score",
}


def category_for(record: dict[str, Any]) -> str | None:
    key, fields = record["key"], record["fields"]
    if key.startswith("RECG_"):
        return "re"
    if fields.get("13") == "All":
        return "all"
    faction = " ".join(field_values(fields.get("14")))
    if faction == "0":
        return "no-org"
    if faction in {"1", "2", "1 2"}:
        return "ccg"
    if faction == "3":
        return "anteiku"
    if faction == "4":
        return "aogiri"
    return None


def item_label(item_id: str) -> str:
    if item_id in ITEM_LABELS:
        return ITEM_LABELS[item_id]
    name_key = items.get(item_id, {}).get("fields", {}).get("2")
    return str(translations.get(name_key, name_key or f"Item {item_id}"))


scene_output: list[dict[str, Any]] = []
for collection in collections:
    category = category_for(collection)
    if category is None:
        continue
    scene_id, fields = collection["key"], collection["fields"]
    scene_levels = sorted(levels_by_scene.get(scene_id, []), key=lambda record: int(record["key"].rsplit("Lv", 1)[1]))
    exported_levels: list[dict[str, Any]] = []
    for index, level in enumerate(scene_levels):
        level_fields = level["fields"]
        attr = attrs.get(str(level_fields.get("3")), {})
        stat_type = STAT_NAMES.get(str(attr.get("5")), str(attr.get("5", "Unknown")))
        try:
            stat_value = float(json.loads(str(attr.get("7", "[0]")))[0])
        except Exception:
            stat_value = 0.0
        item_ids = field_values(level_fields.get("4"))
        cost_values = packed_varints(raw_costs.get(level["key"], [b""])[0]) if raw_costs.get(level["key"]) else []
        costs = [
            {"itemId": item_id, "name": item_label(item_id), "amount": cost_values[position] if position < len(cost_values) else 0}
            for position, item_id in enumerate(item_ids)
        ]
        next_value = stat_value
        if index + 1 < len(scene_levels):
            next_attr = attrs.get(str(scene_levels[index + 1]["fields"].get("3")), {})
            try:
                next_value = float(json.loads(str(next_attr.get("7", "[0]")))[0])
            except Exception:
                next_value = stat_value
        delta = next_value - stat_value
        cp_per_unit = round(delta * CP_WEIGHTS.get(stat_type, 0))
        exported_levels.append({
            "level": index + 1,
            "rank": RANKS[index] if index < len(RANKS) else f"Lv{index + 1}",
            "stat": stat_type,
            "value": stat_value,
            "nextValue": next_value,
            "delta": delta,
            "costs": costs,
            "cpPerUnit": cp_per_unit,
            "max": index == len(scene_levels) - 1,
        })

    all_costs: dict[str, dict[str, Any]] = {}
    for level in exported_levels:
        for cost in level["costs"]:
            bucket = all_costs.setdefault(cost["itemId"], {"itemId": cost["itemId"], "name": cost["name"], "amount": 0})
            bucket["amount"] += cost["amount"]
    initial_value = exported_levels[0]["value"] if exported_levels else 0
    maximum_value = exported_levels[-1]["value"] if exported_levels else 0
    total_cp_per_unit = round((maximum_value - initial_value) * CP_WEIGHTS.get(exported_levels[0]["stat"] if exported_levels else "", 0))
    total_score = sum(cost["amount"] for cost in all_costs.values())
    scene_output.append({
        "id": scene_id,
        "category": category,
        "categoryLabel": {"all": "All Characters", "ccg": "CCG", "anteiku": "Anteiku", "aogiri": "Aogiri Tree", "re": ":RE", "no-org": "No Org"}[category],
        "effectiveObject": ":RE Collection" if category == "re" else {"all": "All Characters", "ccg": "CCG Characters", "anteiku": "Anteiku Characters", "aogiri": "Aogiri Tree Characters", "no-org": "No Organization Characters"}[category],
        "artKey": str(fields.get("12", scene_id)),
        "image": f"scene-art/{str(fields.get('12', scene_id)).lower()}.webp",
        "unlock": str(translations.get(fields.get("11"), fields.get("11", "Unlocked for simulator"))),
        "unlockType": fields.get("2"),
        "unlockTarget": fields.get("7"),
        "unlockParameter": fields.get("8"),
        "levels": exported_levels,
        "maxLevel": len(exported_levels),
        "stat": exported_levels[0]["stat"] if exported_levels else "Unknown",
        "initialValue": initial_value,
        "maximumValue": maximum_value,
        "totalCpPerUnit": total_cp_per_unit,
        "totalCosts": list(all_costs.values()),
        "totalScore": total_score,
        "cpPerScorePerUnit": total_cp_per_unit / total_score if total_score else 0,
    })

scene_output.sort(key=lambda scene: ({"all": 0, "ccg": 1, "anteiku": 2, "aogiri": 3, "re": 4, "no-org": 5}[scene["category"]], scene["id"]))
output = {
    "meta": {
        "title": "XIII Files Scene Enhancement Simulator",
        "source": "Tokyo Ghoul: Awakening APK tables CGCollection, CGCollectionEffectLevel and AttrEffect",
        "sceneCount": len(scene_output),
        "cpFormulaPerAffectedUnit": "round(ATK × 1.1 + DEF × 1.3 + HP × 0.07)",
        "cpFormulaEvidence": "Incremental least-squares fit across 122 paired game CP/stat snapshots; 5.25 CP mean absolute error with fixed weights.",
        "notes": [
            "Unlock requirements and enhancement are separate. All scenes are treated as unlocked in this simulator.",
            "CP totals depend on how many matching units are used in the team; the website exposes an affected-unit control.",
            "Currencies are separate resources. CP-per-score sums required score items only as a comparison index and preserves the exact currency breakdown.",
        ],
    },
    "currencies": [
        {"itemId": item_id, "name": name, "unlimited": True}
        for item_id, name in ITEM_LABELS.items()
    ],
    "scenes": scene_output,
}
(SITE / "scene-simulator-data.json").write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Exported {len(scene_output)} scenes and {sum(len(scene['levels']) for scene in scene_output)} enhancement states")
