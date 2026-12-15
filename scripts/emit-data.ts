/**
 * Write the validated data modules as JSON into generated/, for consumers that
 * cannot import TypeScript (scripts/render_pages.py, JSON Schema tooling).
 *
 * Usage: bun scripts/emit-data.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { commentaryWorks } from "../src/lib/commentary/works.ts";
import { glossary } from "../src/lib/glossary/data.ts";
import { arabicSource, hikam } from "../src/lib/hikam/data.ts";
import { reviewQuestions } from "../src/lib/review/doc.ts";
import { sources } from "../src/lib/sources/sources.ts";

const out = resolve(import.meta.dir, "../generated");
mkdirSync(out, { recursive: true });

const files: Record<string, object> = {
  "hikam.json": { $schema: "../schemas/hikam.schema.json", arabicSource, hikam },
  "glossary.json": { $schema: "../schemas/glossary.schema.json", terms: glossary },
  "commentary-works.json": {
    $schema: "../schemas/commentary-works.schema.json",
    works: commentaryWorks,
  },
  "sources.json": { $schema: "../schemas/sources.schema.json", sources },
  "review-questions.json": {
    $schema: "../schemas/review-questions.schema.json",
    ...reviewQuestions,
  },
};
for (const [name, data] of Object.entries(files)) {
  writeFileSync(resolve(out, name), `${JSON.stringify(data, null, 2)}\n`);
}
console.log(`wrote ${Object.keys(files).join(", ")} to generated/`);
