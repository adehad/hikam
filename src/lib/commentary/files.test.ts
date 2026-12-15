import { expect, test } from "bun:test";
import { resolve } from "node:path";
import { hikam } from "../hikam/data.ts";
import { readCommentaryFiles } from "./files.ts";
import { covers, workById } from "./works.ts";

const files = readCommentaryFiles(resolve(import.meta.dir, "../../.."));

test("each commentary file is on aphorisms of the text, within its work's coverage", () => {
  const numbers = new Set(hikam.map((h) => String(h.number)));
  for (const file of files) {
    const work = workById(file.workId);
    for (const n of Object.keys(file.aphorisms)) {
      expect(numbers.has(n), `${file.workId} on ${n}`).toBe(true);
      if (work) expect(covers(work, Number(n)), `${file.workId} covers ${n}`).toBe(true);
    }
  }
});

test("a work's coverage has a segment on every aphorism it covers", () => {
  for (const file of files) {
    const work = workById(file.workId);
    if (!work?.coverage) continue;
    for (let n = work.coverage.first; n <= work.coverage.last; n++) {
      if (!covers(work, n)) continue;
      expect(file.aphorisms[String(n)], `${file.workId} on ${n}`).toBeDefined();
    }
  }
});
