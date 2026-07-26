from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


SITE = Path(__file__).resolve().parents[1]
ROOT = SITE.parent
DEFAULT_REMOTE_ROOT = "/sdcard/Android/data/com.tokyoghoulsea1.google/files/assets"


def load_unitypy():
    sys.path.insert(0, str(ROOT / ".tools" / "python"))
    import UnityPy  # type: ignore

    return UnityPy


def read_remote_bundle(adb: Path, remote_path: str) -> bytes:
    result = subprocess.run(
        [str(adb), "exec-out", "cat", remote_path],
        check=False,
        capture_output=True,
    )
    if result.returncode or not result.stdout:
        error = result.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(error or f"Could not read {remote_path}")
    return result.stdout


def read_bundle(args: argparse.Namespace, bundle_name: str) -> bytes:
    if args.source_dir:
        return (args.source_dir / bundle_name).read_bytes()
    return read_remote_bundle(args.adb, f"{args.remote_root.rstrip('/')}/{bundle_name}")


def extract_texture(UnityPy, bundle_bytes: bytes, expected_name: str):
    offsets = [match.start() for match in re.finditer(b"UnityFS\x00", bundle_bytes[:4096])]
    if not offsets:
        raise RuntimeError("UnityFS signature was not found")

    # The game prepends a short decoy UnityFS header. The final signature is
    # the real Unity bundle, matching the wrapper used by the APK asset pack.
    environment = UnityPy.load(bundle_bytes[offsets[-1] :])
    textures = []
    for obj in environment.objects:
        if obj.type.name != "Texture2D":
            continue
        texture = obj.read()
        textures.append(texture)
        if str(getattr(texture, "m_Name", "")).lower() == expected_name.lower():
            return texture
    if len(textures) == 1:
        return textures[0]
    raise RuntimeError(f"Expected texture {expected_name!r}; found {len(textures)} Texture2D objects")


def main() -> int:
    parser = argparse.ArgumentParser(description="Export Scene Collection artwork from the LDPlayer asset cache.")
    parser.add_argument(
        "--adb",
        type=Path,
        default=Path(r"I:\LDPlayer\LDPlayer14\adb.exe"),
        help="Path to adb.exe. Ignored when --source-dir is supplied.",
    )
    parser.add_argument("--source-dir", type=Path, help="Optional local folder containing the raw *_big bundles.")
    parser.add_argument("--remote-root", default=DEFAULT_REMOTE_ROOT)
    parser.add_argument("--out", type=Path, default=SITE / "scene-art")
    parser.add_argument("--quality", type=int, default=84)
    parser.add_argument("--skip-existing", action="store_true", help="Keep artwork files that have already been exported.")
    args = parser.parse_args()

    if not args.source_dir and not args.adb.exists():
        raise FileNotFoundError(f"adb.exe was not found: {args.adb}")

    data = json.loads((SITE / "scene-simulator-data.json").read_text(encoding="utf-8"))
    scenes = data["scenes"]
    args.out.mkdir(parents=True, exist_ok=True)
    UnityPy = load_unitypy()

    exported = 0
    failures: list[dict[str, str]] = []
    for scene in scenes:
        art_key = str(scene["artKey"])
        bundle_name = f"{art_key.lower()}_big"
        destination = args.out / f"{art_key.lower()}.webp"
        if args.skip_existing and destination.exists():
            exported += 1
            print(f"[{exported:02d}/{len(scenes)}] {art_key} -> {destination.name} (existing)")
            continue
        try:
            raw = read_bundle(args, bundle_name)
            texture = extract_texture(UnityPy, raw, bundle_name)
            image = texture.image
            if image.mode not in {"RGB", "RGBA"}:
                image = image.convert("RGBA")
            image.save(destination, "WEBP", quality=max(1, min(100, args.quality)), method=6)
            exported += 1
            print(f"[{exported:02d}/{len(scenes)}] {art_key} -> {destination.name}")
        except Exception as exc:
            failures.append({"artKey": art_key, "bundle": bundle_name, "error": repr(exc)})
            print(f"[ERROR] {art_key}: {exc}", file=sys.stderr)

    manifest = {
        "source": str(args.source_dir or args.remote_root),
        "format": "webp",
        "quality": args.quality,
        "sceneCount": len(scenes),
        "exported": exported,
        "failures": failures,
        "files": {scene["id"]: f"scene-art/{str(scene['artKey']).lower()}.webp" for scene in scenes},
    }
    (args.out / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Exported {exported}/{len(scenes)} Scene artworks ({len(failures)} failures)")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
