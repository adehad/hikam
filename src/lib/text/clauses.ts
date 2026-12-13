/** A clause mark, any closing quotes or brackets after it, and the space that ends the clause. */
const CLAUSE_END = /([,;:.?!][”’)\]]*\s*)\s(?=\S)/gu;

/**
 * The English as it is set: in clause lines. The translator's own line breaks
 * win; a translation without any breaks after each clause, by turning the last
 * space after the clause mark into a line break. The result is exactly as long
 * as the text, so anchor offsets into the text hold for the lines too.
 */
export function clauseLines(text: string): string {
  return text.includes("\n") ? text : text.replace(CLAUSE_END, "$1\n");
}

/**
 * The punctuation before the first letter, and the rest. ::first-letter would
 * take that punctuation into the initial, so it is set apart to hang outside.
 */
export function leadPunctuation(text: string): [string, string] {
  const lead = /^\p{P}*/u.exec(text)?.[0] ?? "";
  return [lead, text.slice(lead.length)];
}

/** Clause lines cut after the first, which sits beside the drop cap; the parts join back to `lines`. */
export function firstClause(lines: string): [string, string] {
  const end = lines.indexOf("\n");
  return end === -1 ? [lines, ""] : [lines.slice(0, end + 1), lines.slice(end + 1)];
}
