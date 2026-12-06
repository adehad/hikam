/**
 * Build the FlexSearch index over both languages and write it to
 * public/search-index.json for the client to import. Translator's notes go to
 * public/search-notes.json, which the client fetches only when asked to search them.
 *
 * Usage: bun scripts/build-search-index.ts
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { hikam } from "../src/lib/hikam/data.ts";
import {
  createNotesIndex,
  createSearchIndex,
  exportNotesIndex,
  exportSearchIndex,
} from "../src/lib/search/search-index.ts";

const index = createSearchIndex();
for (const h of hikam) {
  index.add({ id: h.number, arabic: h.arabic, english: h.english?.text ?? "" });
}

const output = resolve(import.meta.dir, "../public/search-index.json");
const json = JSON.stringify(exportSearchIndex(index));
writeFileSync(output, json);
console.log(`indexed ${hikam.length} aphorisms, ${(json.length / 1024).toFixed(1)} KB`);

const notesIndex = createNotesIndex();
const notes: Record<number, string> = {};
for (const h of hikam) {
  const text = h.english?.notes;
  if (!text) continue;
  notesIndex.add({ id: h.number, notes: text });
  notes[h.number] = text;
}
const notesJson = JSON.stringify({ index: exportNotesIndex(notesIndex), notes });
writeFileSync(resolve(import.meta.dir, "../public/search-notes.json"), notesJson);
console.log(
  `indexed ${Object.keys(notes).length} notes, ${(notesJson.length / 1024).toFixed(1)} KB`,
);
