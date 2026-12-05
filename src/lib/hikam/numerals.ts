export type Roundel = { text: string; width: number };

/** The roundel numeral's size in SVG user units; the advance is a Cormorant Garamond 600 digit in em. */
export const ROUNDEL_FONT_SIZE = 20;
const DIGIT_ADVANCE = 0.5;

/** The headpiece roundel for a number: a circle that stretches into a pill for wider numbers. */
export function roundel(n: number): Roundel {
  const text = String(n);
  const width = Math.max(32, Math.ceil(text.length * DIGIT_ADVANCE * ROUNDEL_FONT_SIZE) + 18);
  return { text, width };
}
