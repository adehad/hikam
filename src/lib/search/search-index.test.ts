import { describe, expect, test } from "bun:test";
import {
  createSearchIndex,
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
    english: "The onrush of aspirations does not breach the ramparts of divine decree.",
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

  test("an exported index answers the same after import", () => {
    const restored = importSearchIndex(exportSearchIndex(index));
    expect(searchIds(restored, "tajrid")).toEqual([2]);
    expect(searchIds(restored, "الاقدار")).toEqual([3]);
  });
});
