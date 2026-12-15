import { expect, test } from "bun:test";
import { taperLines, type Run, type Word } from "./taper.ts";

const text = (words: Word[]): string => words.map((w) => w.map((r) => r.text).join("")).join(" ");

const RUNS: Run[] = [
  { text: "Here end the 264 aphorisms of Ibn ʿAṭāʾillāh al-Iskandarī. English translation by " },
  { text: "Dr Yusuf Chaudhary", kind: "name" },
  { text: ". Arabic transcribed from " },
  { text: "Al-Hikam of Ibn Ata Illah Iskandari", kind: "title" },
  { text: ". Set in Cormorant Garamond, EB Garamond, Aref Ruqaa and Amiri." },
];

test("no line is longer than the one above or than the widest", () => {
  const lengths = taperLines(RUNS, 46).map((line) => text(line).length);
  expect(lengths[0]).toBeLessThanOrEqual(46);
  for (let k = 1; k < lengths.length; k += 1)
    expect(lengths[k]).toBeLessThanOrEqual(lengths[k - 1]!);
});

test("the lines keep every word, its style and the punctuation glued to it", () => {
  const lines = taperLines(RUNS, 46);
  expect(lines.map(text).join(" ")).toBe(RUNS.map((r) => r.text).join(""));
  const chaudhary = lines.flat().find((word) => word.some((r) => r.text === "Chaudhary"));
  expect(chaudhary).toEqual([{ text: "Chaudhary", kind: "name" }, { text: "." }]);
});

test("where no strict taper exists, a line outruns the one above by a character or two", () => {
  expect(taperLines([{ text: "aaaa bbbbb" }], 6).map(text)).toEqual(["aaaa", "bbbbb"]);
  expect(() => taperLines([{ text: "aaaa bbbbbbbb" }], 8)).toThrow();
});

test("a word longer than the widest line cannot be tapered", () => {
  expect(() => taperLines([{ text: "a".repeat(50) }], 46)).toThrow();
});
