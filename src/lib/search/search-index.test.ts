import { describe, expect, test } from "bun:test";
import {
  createNotesIndex,
  createSearchIndex,
  exportNotesIndex,
  importNotesIndex,
  noteSnippet,
  searchNoteIds,
  exportSearchIndex,
  importSearchIndex,
  searchIds,
  type SearchDoc,
} from "./search-index.ts";

const DOCS: SearchDoc[] = [
  {
    id: 2,
    arabic: "إِرادَتُكَ التَّجْريدَ مَعَ إِقامَةِ اللّٰهِ إِيّاكَ فِي الأَسْبابِ مِنَ الشَّهْوَةِ الخَفِيَّةِ",
    english: "Your wish for tajrīd while God has placed you among means is a hidden desire.",
  },
  {
    id: 3,
    arabic: "سَوابِقُ الهِمَمِ لا تَخْرِقُ أَسْوارَ الأَقْدارِ",
    english: "The onrush of aspirations\ndoes not breach the ramparts of divine decree.",
  },
  {
    id: 5,
    arabic: "اجْتِهادُكَ فيما ضُمِنَ لَكَ وَتَقْصيرُكَ فيما طُلِبَ مِنْكَ دَليلٌ عَلى انْطِماسِ البَصيرَةِ مِنْكَ",
    english: "Striving for what is guaranteed shows the blurring of your baṣīra and maʿrifa.",
  },
];

function buildIndex() {
  const index = createSearchIndex();
  for (const doc of DOCS) index.add(doc);
  return index;
}

describe("search index", () => {
  const index = buildIndex();

  test("plain typing finds transliteration with diacritics", () => {
    expect(searchIds(index, "tajrid")).toEqual([2]);
    expect(searchIds(index, "basira")).toEqual([5]);
    expect(searchIds(index, "ma'rifa")).toEqual([5]);
  });

  test("typing the accented form also matches", () => {
    expect(searchIds(index, "maʿrifa")).toEqual([5]);
  });

  test("bare Arabic finds vowelled Arabic", () => {
    expect(searchIds(index, "الاقدار")).toEqual([3]);
    expect(searchIds(index, "البصيره")).toEqual([5]);
  });

  test("vowelled Arabic query finds the same text", () => {
    expect(searchIds(index, "التَّجْريدَ")).toEqual([2]);
  });

  test("prefixes match while typing", () => {
    expect(searchIds(index, "rampar")).toEqual([3]);
    expect(searchIds(index, "سوا")).toEqual([3]);
  });

  test("a line break separates words like a space", () => {
    expect(searchIds(index, "aspirations")).toEqual([3]);
    expect(searchIds(index, "does")).toEqual([3]);
  });

  test("an exported index answers the same after import", () => {
    const restored = importSearchIndex(exportSearchIndex(index));
    expect(searchIds(restored, "tajrid")).toEqual([2]);
    expect(searchIds(restored, "الاقدار")).toEqual([3]);
  });
});

describe("translator's notes", () => {
  const NOTES = [
    { id: 4, notes: "The word maʿrifa is rendered 'gnosis' throughout." },
    { id: 9, notes: "ghayruka means Allah, a long explanation follows here so the note runs on." },
  ];
  const notes = createNotesIndex();
  for (const doc of NOTES) notes.add(doc);

  test("the base index never returns a note-only word", () => {
    expect(searchIds(buildIndex(), "gnosis")).toEqual([]);
    expect(searchIds(buildIndex(), "ghayruka")).toEqual([]);
  });

  test("the notes index finds them, folded", () => {
    expect(searchNoteIds(notes, "gnosis")).toEqual([4]);
    expect(searchNoteIds(notes, "marifa")).toEqual([4]);
    expect(searchNoteIds(notes, "ma'rifa")).toEqual([4]);
    expect(searchNoteIds(notes, "ghayr")).toEqual([9]);
  });

  test("an exported notes index answers the same after import", () => {
    expect(searchNoteIds(importNotesIndex(exportNotesIndex(notes)), "marifa")).toEqual([4]);
  });

  test("the snippet is cut from the original text around the match", () => {
    expect(noteSnippet(NOTES[0]!.notes, "marifa")).toContain("maʿrifa");
    const long = `${"word ".repeat(30)}maʿrifa ends here`;
    const snippet = noteSnippet(long, "marifa", 60);
    expect(snippet.startsWith("…")).toBe(true);
    expect(snippet).toContain("maʿrifa");
  });
});
