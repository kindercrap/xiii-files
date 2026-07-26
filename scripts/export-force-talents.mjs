import fs from "node:fs";
import path from "node:path";

const siteDir = path.resolve(import.meta.dirname, "..");
const sourceDir = path.resolve(siteDir, "..", "ldplayer-btc-export-2026-07-24");

const readRecords = file => JSON.parse(fs.readFileSync(path.join(sourceDir, file), "utf8")).records || [];
const nodeRecords = readRecords("decoded-00144_FactionTalentNode.json");
const effectRecords = readRecords("decoded-00072_FactionTalentEffect.json");
const translationRecords = readRecords("decoded-00155_TranslateForMultiEN.json");

const translations = new Map(translationRecords.map(record => [record.key, record.fields?.["2"] || record.key]));
const effects = new Map(effectRecords.map(record => [record.key, record]));

function positionFor(key) {
  let match = key.match(/^FactionTalent_CCG_(\d+)$/);
  if (match) {
    const number = Number(match[1]);
    if (number >= 1 && number <= 19) return { row: "core", column: number };
    if (number >= 20 && number <= 37) return { row: "advanced", column: number - 18 };
    return null;
  }
  match = key.match(/^FactionTalent_CCG_m(\d+)$/);
  if (match) return { row: "core", column: Number(match[1]) };
  match = key.match(/^FactionTalent_CCG_a(\d+)$/);
  if (match) return { row: "advanced", column: Number(match[1]) - 18 };
  return null;
}

const included = new Set(nodeRecords.filter(record => positionFor(record.key)).map(record => record.key));

const nodes = nodeRecords.flatMap(record => {
  const position = positionFor(record.key);
  if (!position) return [];
  const fields = record.fields || {};
  const effect = effects.get(fields["13"]);
  let next = {};
  try { next = JSON.parse(fields["5"] || "{}"); } catch { next = {}; }
  const effectTextKey = effect?.fields?.["2"];
  return [{
    id: record.key,
    row: position.row,
    column: position.column,
    name: translations.get(fields["2"]) || fields["2"] || record.key,
    description: translations.get(fields["3"]) || fields["3"] || "CCG Force Talent",
    effect: translations.get(effectTextKey) || effectTextKey || "Effect data unavailable",
    cost: Number(fields["12"]) || 0,
    requires: included.has(fields["4"]) ? fields["4"] : "",
    next: Object.values(next).filter(id => included.has(id)),
    unlockRequirement: translations.get(fields["10"]) || fields["10"] || "",
    iconKey: fields["8"] || ""
  }];
}).sort((a, b) => a.column - b.column || (a.row === "advanced" ? -1 : 1));

const output = {
  meta: {
    faction: "CCG",
    certificateItemId: "20242",
    certificatesPerCp: 20,
    cpPer50000Certificates: 2500,
    source: "Tokyo Ghoul: Awakening APK tables (FactionTalentNode, FactionTalentEffect, TranslateForMultiEN)",
    note: "Combat Power is an empirical full-CCG-team estimate supplied from in-game testing; special combat effects may not add displayed CP at the same rate."
  },
  nodes
};

fs.writeFileSync(path.join(siteDir, "force-talent-ccg-data.json"), `${JSON.stringify(output, null, 2)}\n`);
console.log(`Exported ${nodes.length} CCG Force Talent nodes (${nodes.filter(node => node.row === "core").length} core, ${nodes.filter(node => node.row === "advanced").length} advanced).`);
