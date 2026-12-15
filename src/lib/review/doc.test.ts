import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderReviewDoc } from "./doc.ts";

test("docs/translation-review.md matches the review questions", () => {
  const committed = readFileSync(
    resolve(import.meta.dir, "../../../docs/translation-review.md"),
    "utf8",
  );
  expect(committed, "stale; run bun run review-doc").toBe(renderReviewDoc());
});
