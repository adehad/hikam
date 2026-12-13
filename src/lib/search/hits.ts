import { foldForSearch } from "./fold.ts";

/**
 * Text folded as foldForSearch folds it, with the span of the original text
 * each folded UTF-16 unit came from: `from[i]` to `to[i]`, end exclusive.
 */
export interface FoldedText {
  folded: string;
  from: number[];
  to: number[];
}

/** Combining marks, harakat and tatweel fold away but belong to the letter before them. */
const ATTACHED = /^[\p{M}ـ]$/u;
const VOWEL = /^[aeiou]$/;
/** The ʿayn and hamza letters of transliteration, which fold away; quote marks are not among them. */
const SIGN = /^[ʻʼʾʿ]$/;
const WORD_CHAR = /^[\p{L}\p{M}]$/u;

export function foldWithOffsets(text: string): FoldedText {
  const result: FoldedText = { folded: "", from: [], to: [] };
  const extendLast = (end: number) => {
    if (result.to.length > 0) result.to[result.to.length - 1] = end;
  };
  let at = 0;
  for (const char of text) {
    const end = at + char.length;
    const out = foldForSearch(char);
    if (out === "" && ATTACHED.test(char)) extendLast(end);
    for (let i = 0; i < out.length; i++) {
      const unit = out.charAt(i);
      // foldLatin collapses a run of one vowel. The repeat joins the vowel before it
      // only when nothing stands between them, so "sa" in "saʾala" stops at the sign.
      if (VOWEL.test(unit) && result.folded.endsWith(unit)) {
        if (result.to.at(-1) === at) extendLast(end);
        continue;
      }
      result.folded += unit;
      result.from.push(at);
      result.to.push(end);
    }
    at = end;
  }
  return result;
}

function offset(offsets: readonly number[], i: number): number {
  const value = offsets[i];
  if (value === undefined) throw new RangeError(`no offset for folded unit ${i}`);
  return value;
}

/** Whether `text[i]` is an ʿayn or hamza sign with no letter on its other side. */
function edgeSign(text: string, i: number, outward: number): boolean {
  return SIGN.test(text.charAt(i)) && !WORD_CHAR.test(text.charAt(i + outward));
}

/**
 * Where any of the folded terms occurs in the text, as spans of the original
 * text, in order and merged where they overlap. A span takes in an ʿayn or
 * hamza sign that opens or closes the word it starts or ends.
 */
export function findHits(text: string, terms: readonly string[]): Array<[number, number]> {
  const { folded, from, to } = foldWithOffsets(text);
  const spans: Array<[number, number]> = [];
  for (const term of terms) {
    if (term === "") continue;
    for (let i = folded.indexOf(term); i >= 0; i = folded.indexOf(term, i + term.length)) {
      let start = offset(from, i);
      let end = offset(to, i + term.length - 1);
      if (start > 0 && edgeSign(text, start - 1, -1)) start -= 1;
      if (edgeSign(text, end, 1)) end += 1;
      spans.push([start, end]);
    }
  }
  spans.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const span of spans) {
    const last = merged.at(-1);
    if (last && span[0] < last[1]) last[1] = Math.max(last[1], span[1]);
    else merged.push(span);
  }
  return merged;
}
