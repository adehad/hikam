import { arabicSource as source, hikam as entries } from "../../../data/hikam.ts";
import { HikamFileSchema, type Hikmah } from "../../schema/hikmah.ts";

const file = HikamFileSchema.parse({ arabicSource: source, hikam: entries });

export const arabicSource = file.arabicSource;
export const hikam: readonly Hikmah[] = file.hikam;

export function hikmahByNumber(number: number): Hikmah | undefined {
  return hikam.find((h) => h.number === number);
}

/** Cut at a word boundary so sidebar previews never end mid-word. */
export function preview(text: string, maxLength: number): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= maxLength) return flat;
  const cut = flat.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLength / 2 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}
