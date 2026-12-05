/**
 * Build the FlexSearch index over both languages and write it to
 * public/search-index.json for the client to import.
 *
 * Usage: bun scripts/build-search-index.ts
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { hikam } from "../src/lib/hikam/data.ts";
import { createSearchIndex, exportSearchIndex } from "../src/lib/search/search-index.ts";

const index = createSearchIndex();
for (const h of hikam) {
  index.add({ id: h.number, arabic: h.arabic, english: h.english?.text ?? "" });
}

const output = resolve(import.meta.dir, "../public/search-index.json");
const json = JSON.stringify(exportSearchIndex(index));
writeFileSync(output, json);
console.log(`indexed ${hikam.length} aphorisms, ${(json.length / 1024).toFixed(1)} KB`);
