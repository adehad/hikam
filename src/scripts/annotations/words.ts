/**
 * Word boundaries in a base text. A word is a run of letters, combining marks
 * and digits, so an Arabic word keeps its ḥarakāt and a span never ends
 * between a letter and its mark.
 */
const WORD_CHAR = /[\p{L}\p{M}\p{N}'’]/u;

export type Span = { start: number; end: number };

function isWordChar(text: string, at: number): boolean {
  return WORD_CHAR.test(text.charAt(at));
}

/**
 * The span trimmed of the spaces and punctuation at its ends, then widened to
 * the whole words it touches; null when it holds no word.
 */
export function snapToWords(text: string, start: number, end: number): Span | null {
  let from = start;
  let to = end;
  while (from < to && !isWordChar(text, from)) from++;
  while (to > from && !isWordChar(text, to - 1)) to--;
  if (from >= to) return null;
  while (from > 0 && isWordChar(text, from - 1)) from--;
  while (to < text.length && isWordChar(text, to)) to++;
  return { start: from, end: to };
}
