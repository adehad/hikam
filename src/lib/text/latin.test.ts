import { describe, expect, test } from "bun:test";
import { foldLatin } from "./latin.ts";

describe("foldLatin", () => {
  test.each([
    ["tajrīd", "tajrid"],
    ["maʿrifa", "marifa"],
    ["baṣīra", "basira"],
    ["ikhlāṣ", "ikhlas"],
    ["al-Ṭūsī", "al-tusi"],
    ["Ibn ʿAṭāʾillāh", "ibn ataillah"],
    ["sawābiq al-himam", "sawabiq al-himam"],
  ])("%s folds to %s", (input, expected) => {
    expect(foldLatin(input)).toBe(expected);
  });

  test("plain typings of maʿrifa all match the accented form", () => {
    const target = foldLatin("maʿrifa");
    for (const typed of [
      "marifa",
      "ma'rifa",
      "ma’rifa",
      "ma`rifa",
      "maarifa",
      "MAʿRIFA",
      "maʾrifa",
    ]) {
      expect(foldLatin(typed)).toBe(target);
    }
  });

  test("drops every ʿayn and hamza sign", () => {
    expect(foldLatin("ʻaʼbʾcʿd‘e’f")).toBe("abcdef");
  });

  test("leaves Arabic letters untouched", () => {
    expect(foldLatin("حكمة")).toBe("حكمة");
  });
});
