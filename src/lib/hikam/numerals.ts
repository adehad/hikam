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

/** A headpiece roundel that stretches into a pill for long numerals, so CCLXIV still fits. */
export function roundel(text: string): Roundel {
  const length = [...text].length;
  const fontSize = length <= 3 ? 20 : length <= 5 ? 17 : 15;
  const width = Math.max(32, Math.ceil(length * fontSize * 0.62) + 14);
  return { text, fontSize, width, fit: length > 4 ? width - 14 : undefined };
}
