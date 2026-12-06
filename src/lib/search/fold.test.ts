import { expect, test } from "bun:test";
import { foldForSearch } from "./fold.ts";

test("folds mixed Arabic and transliteration in one pass", () => {
  expect(foldForSearch("al-tajrīd التَّجْريدِ")).toBe(foldForSearch("al-tajrid التجريد"));
});

test("Arabic with madda folds to bare alif rather than leaving a combining mark", () => {
  expect(foldForSearch("آمَنَ")).toBe("امن");
});
