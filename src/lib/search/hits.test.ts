import { describe, expect, test } from "bun:test";
import { queryTerms } from "../commentary/filter.ts";
import { foldForSearch } from "./fold.ts";
import { findHits, foldWithOffsets } from "./hits.ts";

const hits = (text: string, ...query: string[]) =>
  findHits(text, query.map(foldForSearch)).map(([from, to]) => text.slice(from, to));

const SAMPLES = [
  "أَرِحْ نَفْسَكَ مِنَ التَّدْبيرِ.",
  "اللّٰهُ آمَنَ بِـالإِجابةِ",
  "Ibn ʿAjība on al-Ḥikam al-ʿAṭāʾiyya",
  "Maarifa, ma'rifa and Ajība",
  "𝐀 rest 🙂 rest",
  "Ibn ʿAjība on al-Ḥikam".normalize("NFD"),
];

describe("foldWithOffsets", () => {
  test.each(SAMPLES)("folds %p as foldForSearch does, one offset per unit", (text) => {
    const { folded, from, to } = foldWithOffsets(text);
    expect(folded).toBe(foldForSearch(text));
    expect(from).toHaveLength(folded.length);
    expect(to).toHaveLength(folded.length);
  });
});

describe("findHits", () => {
  test("marks Arabic typed without harakat over the vowelled letters, final vowel included", () => {
    expect(hits("أَرِحْ نَفْسَكَ مِنَ التَّدْبيرِ.", "التدبير")).toEqual(["التَّدْبيرِ"]);
  });

  test("takes in tatweel and hamza seats", () => {
    expect(hits("بِـالإِجابةِ", "بالاجابه")).toEqual(["بِـالإِجابةِ"]);
  });

  test("marks transliteration with its diacritics and the ʿayn inside the word", () => {
    expect(hits("Ibn Ajība wrote on maʿrifa.", "ajiba", "marifa")).toEqual(["Ajība", "maʿrifa"]);
    expect(hits("al-Ḥikam", "hikam")).toEqual(["Ḥikam"]);
  });

  test("takes in an ʿayn that opens the word and a hamza that closes it", () => {
    expect(hits("Ibn ʿAjība", "ajiba")).toEqual(["ʿAjība"]);
    expect(hits("the ʿulamāʾ said", "ulama")).toEqual(["ʿulamāʾ"]);
  });

  test("stops short of a sign with more of the word beyond it", () => {
    expect(hits("saʾala", "sa")).toEqual(["sa"]);
  });

  test("leaves quote marks round a word out", () => {
    expect(hits("the ‘rest’ of it", "rest")).toEqual(["rest"]);
  });

  test("keeps combining marks that follow the last letter, in NFD text too", () => {
    expect(hits("Ajī", "aji")).toEqual(["Ajī"]);
    const nfd = "al-Ḥikam".normalize("NFD");
    expect(hits(nfd, "hikam")).toEqual(["Ḥikam".normalize("NFD")]);
  });

  test("keeps its place after characters outside the BMP", () => {
    expect(hits("𝐀 rest 🙂 rest", "rest")).toEqual(["rest", "rest"]);
  });

  test("a vowel typed once matches a doubled one", () => {
    expect(hits("Maarifa", "marifa")).toEqual(["Maarifa"]);
  });

  test("finds every occurrence, in order, and merges overlapping terms", () => {
    expect(hits("Rest is rest, and restful.", "rest")).toEqual(["Rest", "rest", "rest"]);
    expect(hits("planning", "plan", "lanni")).toEqual(["planni"]);
  });

  test("finds nothing for a query of signs alone", () => {
    expect(findHits("ʿAjība", queryTerms("ʿ ' ـ"))).toEqual([]);
    expect(findHits("text", [""])).toEqual([]);
  });

  test.each([
    ["أَرِحْ نَفْسَكَ مِنَ التَّدْبيرِ.", "التدبير"],
    ["Ibn ʿAjība on al-ʿAṭāʾiyya", "ataiyya"],
    ["𝐀 rest 🙂 rest", "rest"],
    ["Maarifa, maʿrifa", "marifa"],
  ])("every span of %p refolds to %p", (text, query) => {
    const term = foldForSearch(query);
    const spans = findHits(text, [term]);
    expect(spans.length).toBeGreaterThan(0);
    for (const [from, to] of spans) expect(foldForSearch(text.slice(from, to))).toBe(term);
  });
});
