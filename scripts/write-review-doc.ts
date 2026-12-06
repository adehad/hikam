/**
 * Write docs/translation-review.md from data/review-questions.ts.
 *
 * Usage: bun scripts/write-review-doc.ts
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderReviewDoc } from "../src/lib/review/doc.ts";

writeFileSync(resolve(import.meta.dir, "../docs/translation-review.md"), renderReviewDoc());
console.log("wrote docs/translation-review.md");
