import { expect, test } from "bun:test";
import { nudge, snapToWords, wordAt } from "./words.ts";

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

function spanOf(text: string, phrase: string) {
  const start = text.indexOf(phrase);
  return { start, end: start + phrase.length };
}

test("the word at an offset is whole, with its ḥarakāt, from anywhere inside or at its edges", () => {
  const word = "نَفْسَكَ";
  const at = ARABIC.indexOf(word);
  expect(quote(ARABIC, wordAt(ARABIC, at + 3))).toBe(word);
  expect(quote(ARABIC, wordAt(ARABIC, at))).toBe(word);
  expect(quote(ARABIC, wordAt(ARABIC, at + word.length))).toBe(word);
  expect(quote(ENGLISH, wordAt(ENGLISH, ENGLISH.indexOf("planning") + 2))).toBe("planning");
});

test("no word lies between a colon and the space after it", () => {
  expect(wordAt(ENGLISH, ENGLISH.indexOf(":") + 1)).toBeNull();
});

test("nudges add and drop a word at either end", () => {
  const span = spanOf(ENGLISH, "rest from");
  expect(quote(ENGLISH, nudge(ENGLISH, span, "end", true))).toBe("rest from planning");
  expect(quote(ENGLISH, nudge(ENGLISH, span, "start", true))).toBe("yourself rest from");
  expect(quote(ENGLISH, nudge(ENGLISH, span, "end", false))).toBe("rest");
  expect(quote(ENGLISH, nudge(ENGLISH, span, "start", false))).toBe("from");
});

test("a nudge steps over punctuation between words", () => {
  const span = spanOf(ENGLISH, "planning");
  expect(quote(ENGLISH, nudge(ENGLISH, span, "end", true))).toBe("planning: do");
  const longer = spanOf(ENGLISH, "planning: do");
  expect(quote(ENGLISH, nudge(ENGLISH, longer, "end", false))).toBe("planning");
});

test("a nudge never drops the last word or runs past the text", () => {
  const word = spanOf(ENGLISH, "rest");
  expect(nudge(ENGLISH, word, "end", false)).toEqual(word);
  expect(nudge(ENGLISH, word, "start", false)).toEqual(word);
  const first = spanOf(ENGLISH, "Give");
  expect(nudge(ENGLISH, first, "start", true)).toEqual(first);
  const last = spanOf(ENGLISH, "yourself.");
  const lastWord = { start: last.start, end: last.end - 1 };
  expect(nudge(ENGLISH, lastWord, "end", true)).toEqual(lastWord);
});

test("Arabic nudges move by whole vowelled words", () => {
  const span = spanOf(ARABIC, "نَفْسَكَ");
  expect(quote(ARABIC, nudge(ARABIC, span, "end", true))).toBe("نَفْسَكَ مِنَ");
  expect(quote(ARABIC, nudge(ARABIC, span, "start", true))).toBe("أَرِحْ نَفْسَكَ");
  const three = spanOf(ARABIC, "نَفْسَكَ مِنَ التَّدْبيرِ");
  expect(quote(ARABIC, nudge(ARABIC, three, "end", false))).toBe("نَفْسَكَ مِنَ");
  expect(quote(ARABIC, nudge(ARABIC, three, "start", false))).toBe("مِنَ التَّدْبيرِ");
});
