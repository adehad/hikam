import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { CommentaryDocSchema } from "../../schema/commentary-doc.ts";
import { surahsFromKfgqpc, verseText } from "./kfgqpc.ts";
import { SURAHS } from "./surahs.ts";

const surahs = surahsFromKfgqpc(
  JSON.parse(
    readFileSync(resolve(import.meta.dir, "../../../data/quran/hafsData_v2-0.json"), "utf8"),
  ),
);

describe("KFGQPC Hafs data", () => {
  test("drops the trailing verse mark and the space before it", () => {
    expect(verseText("بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ\u00A0\uFC00")).toBe("بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ");
  });

  test("has the verse count of every surah in SURAHS", () => {
    expect(surahs.map((s) => s.verses.length)).toEqual(SURAHS.map((s) => s.ayahs));
  });

  test("every verse is valid verse-node text: no marks, digits or U+06DD", () => {
    for (const { surah, verses } of surahs) {
      const attrs = { surah, ayahStart: 1, ayahEnd: verses.length, verses, translation: null };
      const doc = { type: "doc", content: [{ type: "quranVerse", attrs }] };
      expect(CommentaryDocSchema.safeParse(doc).success).toBe(true);
      for (const verse of verses) expect(verse).not.toMatch(/[\uFC00-\uFDFF]$/u);
    }
  });
});
