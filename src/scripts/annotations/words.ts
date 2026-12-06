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

/** The word that holds or touches `offset`; null in a run of spaces or punctuation. */
export function wordAt(text: string, offset: number): Span | null {
  const at = isWordChar(text, offset) ? offset : offset - 1;
  return at >= 0 && isWordChar(text, at) ? snapToWords(text, at, at + 1) : null;
}

export type Edge = "start" | "end";

/**
 * The span with a word added or dropped at `edge`. It stays as it is where
 * there is no word to add, or where dropping one would leave none.
 */
export function nudge(text: string, span: Span, edge: Edge, grow: boolean): Span {
  const { start, end } = span;
  let at = edge === "start" ? start : end;
  if (edge === "end" && grow) {
    while (at < text.length && !isWordChar(text, at)) at++;
    if (at >= text.length) return span;
    while (at < text.length && isWordChar(text, at)) at++;
    return { start, end: at };
  }
  if (edge === "end") {
    while (at > start && isWordChar(text, at - 1)) at--;
    while (at > start && !isWordChar(text, at - 1)) at--;
    return at > start ? { start, end: at } : span;
  }
  if (grow) {
    while (at > 0 && !isWordChar(text, at - 1)) at--;
    if (at <= 0) return span;
    while (at > 0 && isWordChar(text, at - 1)) at--;
    return { start: at, end };
  }
  while (at < end && isWordChar(text, at)) at++;
  while (at < end && !isWordChar(text, at)) at++;
  return at < end ? { start: at, end } : span;
}
