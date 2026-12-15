import { normalizeArabic } from "../text/arabic.ts";
import { foldLatin } from "../text/latin.ts";

/** The single fold applied to both indexed text and queries. */
export function foldForSearch(text: string): string {
  return foldLatin(normalizeArabic(text));
}
