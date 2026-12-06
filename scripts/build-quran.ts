/**
 * Split KFGQPC's Hafs data into one JSON file per surah under public/quran/,
 * which the commentary editor fetches when a verse is inserted.
 *
 * Usage: bun scripts/build-quran.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { surahsFromKfgqpc } from "../src/lib/quran/kfgqpc.ts";

const source = resolve(import.meta.dir, "../data/quran/hafsData_v2-0.json");
const outDir = resolve(import.meta.dir, "../public/quran");
mkdirSync(outDir, { recursive: true });

const surahs = surahsFromKfgqpc(JSON.parse(readFileSync(source, "utf8")));
for (const surah of surahs) {
  writeFileSync(resolve(outDir, `${surah.surah}.json`), JSON.stringify(surah));
}
console.log(`wrote ${surahs.length} surahs to ${outDir}`);
