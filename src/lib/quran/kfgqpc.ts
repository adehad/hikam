import { z } from "zod";

/** One row of KFGQPC's hafsData_v2-0.json; only the fields used here. */
const RowSchema = z.object({
  sura_no: z.int().min(1).max(114),
  aya_no: z.int().min(1),
  aya_text: z.string().min(2),
});

export type Surah = { surah: number; verses: string[] };

/**
 * `aya_text` ends with a space and a verse mark from the U+FC00 block that
 * the KFGQPC font draws as the ornament. The site renders the number from the
 * data instead, so the mark and the space before it are dropped here.
 */
export function verseText(ayaText: string): string {
  return ayaText.replace(/\s*[\uFC00-\uFDFF]$/u, "");
}

export function surahsFromKfgqpc(json: unknown): Surah[] {
  const rows = z.array(RowSchema).parse(json);
  const surahs: Surah[] = [];
  for (const row of rows) {
    const surah = (surahs[row.sura_no - 1] ??= { surah: row.sura_no, verses: [] });
    if (row.aya_no !== surah.verses.length + 1) {
      throw new Error(`verse ${row.sura_no}:${row.aya_no} is out of order`);
    }
    surah.verses.push(verseText(row.aya_text));
  }
  return surahs;
}
