/**
 * The catchword (taʿqība) for an aphorism: its first two words, as a manuscript
 * writes them at the foot of the page before. Punctuation at either end of a
 * word is dropped, so a Qurʾānic bracket or a colon is never left unpaired.
 */
export function catchword(arabic: string): string {
  return arabic
    .split(/\s+/)
    .map((word) => word.replace(/^\p{P}+|\p{P}+$/gu, ""))
    .filter(Boolean)
    .slice(0, 2)
    .join(" ");
}
