import { expect, test } from "bun:test";
import { snapToWords } from "./words.ts";

const ENGLISH = "Give yourself rest from planning: do not take it on yourself.";
const ARABIC = "أَرِحْ نَفْسَكَ مِنَ التَّدْبيرِ.";

function quote(text: string, span: { start: number; end: number } | null): string | null {
  return span && text.slice(span.start, span.end);
}

test("a selection inside words widens to the whole words", () => {
  const at = ENGLISH.indexOf("ourself");
  expect(quote(ENGLISH, snapToWords(ENGLISH, at, at + 10))).toBe("yourself rest");
});

test("spaces and punctuation at the ends are trimmed", () => {
  const at = ENGLISH.indexOf("planning");
  expect(quote(ENGLISH, snapToWords(ENGLISH, at - 1, at + 10))).toBe("planning");
});

test("a selection of only punctuation holds no word", () => {
  const at = ENGLISH.indexOf(":");
  expect(snapToWords(ENGLISH, at, at + 2)).toBeNull();
});

test("an Arabic word keeps the ḥarakāt on both edges", () => {
  // Starting on the fatḥa after the nūn and ending before the final kasra.
  const word = "نَفْسَكَ";
  const at = ARABIC.indexOf(word);
  expect(quote(ARABIC, snapToWords(ARABIC, at + 1, at + word.length - 1))).toBe(word);
  const last = "التَّدْبيرِ";
  const end = ARABIC.indexOf(last) + last.length;
  expect(quote(ARABIC, snapToWords(ARABIC, end - 3, end - 1))).toBe(last);
});
