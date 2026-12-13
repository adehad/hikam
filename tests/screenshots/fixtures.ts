import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { hikam } from "../../data/hikam.ts";
import { createAnchor } from "../../src/lib/anchors/anchor.ts";
import { surahsFromKfgqpc } from "../../src/lib/quran/kfgqpc.ts";
import { CommentariesResponseSchema } from "../../src/lib/api-client.ts";
import type { Language } from "../../src/schema/anchor.ts";

/** The aphorism the screenshots open, chosen for its translator's note. */
export const FIXTURE_NUMBER = 6;

const entry = hikam.find((h) => h.number === FIXTURE_NUMBER);
if (!entry?.english) throw new Error(`aphorism ${FIXTURE_NUMBER} needs an English text`);
const texts: Record<Language, string> = { ar: entry.arabic, en: entry.english.text };

function anchor(lang: Language, exact: string) {
  const start = texts[lang].indexOf(exact);
  if (start < 0) throw new Error(`"${exact}" is not in the ${lang} text of ${entry?.id}`);
  return createAnchor(texts[lang], lang, start, start + exact.length);
}

const quran = surahsFromKfgqpc(
  JSON.parse(
    readFileSync(resolve(import.meta.dirname, "../../data/quran/hafsData_v2-0.json"), "utf8"),
  ),
);

function verses(surah: number, from: number, to: number): string[] {
  return quran.find((s) => s.surah === surah)?.verses.slice(from - 1, to) ?? [];
}

const text = (value: string) => ({ type: "text" as const, text: value });

const note = { hikmahId: entry.id, workId: "hawashi", kind: "note", bodyText: "" } as const;

/** Margin notes written for the screenshots; the site's real ones live in D1. */
const segments = [
  {
    ...note,
    id: "fixture-pledge",
    position: 0,
    anchors: [anchor("ar", "ضَمِنَ لَكَ الإِجابةَ"), anchor("en", "He has pledged you an answer")],
    body: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            text(
              "What is pledged is an answer, not the thing asked for. The Qurʾān gives the same promise:",
            ),
          ],
        },
        {
          type: "quranVerse",
          attrs: {
            surah: 40,
            ayahStart: 60,
            ayahEnd: 60,
            verses: verses(40, 60, 60),
            translation: "Call on Me and I will answer you.",
          },
        },
        {
          type: "paragraph",
          content: [
            text("A request held back in the form you chose may come back in a form "),
            { type: "text", text: "He", marks: [{ type: "italic" }] },
            text(" chose, at a time He chose."),
          ],
        },
      ],
    },
    createdAt: 1_767_225_600,
    updatedAt: 1_767_225_600,
  },
  {
    ...note,
    id: "fixture-ilhah",
    position: 1,
    anchors: [anchor("ar", "الإلْحاحِ في الدُّعاءِ")],
    body: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            text(
              "Ilḥāḥ is asking again and again. The aphorism does not fault the asking, only the despair that can follow a delay.",
            ),
          ],
        },
      ],
    },
    createdAt: 1_767_225_660,
    updatedAt: 1_767_225_660,
  },
];

export const fixtureCommentaries = CommentariesResponseSchema.parse({
  works: [{ workId: "hawashi", segments }],
});
export const noRevisions = { ar: null, en: null };
