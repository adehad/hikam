const ROMAN: ReadonlyArray<[number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

export function romanNumeral(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) throw new RangeError(`no Roman numeral for ${n}`);
  let rest = n;
  let out = "";
  for (const [value, symbol] of ROMAN) {
    while (rest >= value) {
      out += symbol;
      rest -= value;
    }
  }
  return out;
}

export type Roundel = { text: string; fontSize: number; width: number; fit: number | undefined };

/**
 * Advance widths in em of the numeral glyphs as the headpiece sets them:
 * Roman capitals in Cormorant Garamond 600, Arabic-Indic digits in Amiri.
 */
const ADVANCE: Readonly<Record<string, number>> = {
  I: 0.33,
  V: 0.7,
  X: 0.68,
  L: 0.6,
  C: 0.68,
  D: 0.76,
  M: 0.88,
};
const DIGIT_ADVANCE = 0.52;

/**
 * A headpiece roundel that stretches into a pill for long numerals, so CCLXIV
 * still fits. Long numerals also get `fit`, their estimated width, which the
 * SVG enforces with textLength so a fallback font cannot overflow the pill.
 */
export function roundel(text: string): Roundel {
  const glyphs = [...text];
  const fontSize = glyphs.length <= 3 ? 20 : glyphs.length <= 5 ? 17 : 16;
  const natural = Math.ceil(
    glyphs.reduce((sum, g) => sum + (ADVANCE[g] ?? DIGIT_ADVANCE), 0) * fontSize,
  );
  const width = Math.max(32, natural + 16);
  return { text, fontSize, width, fit: glyphs.length > 4 ? natural : undefined };
}
