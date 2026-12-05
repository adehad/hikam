import { describe, expect, test } from "bun:test";
import { createAnchor, resolveAnchor } from "./anchor.ts";

const ARABIC = "مِنْ عَلامَةِ الاعْتِمادِ عَلى العَمَلِ نُقْصانُ الرَّجاءِ عِنْدَ وُجودِ الزَّلَلِ.";
const ENGLISH =
  "Among the signs of reliance upon one's deeds\nis that hope grows less when a lapse occurs.";

function anchorOn(text: string, phrase: string, lang: "ar" | "en", occurrence = 0) {
  let start = -1;
  for (let i = 0; i <= occurrence; i++) start = text.indexOf(phrase, start + 1);
  return createAnchor(text, lang, start, start + phrase.length);
}

describe("createAnchor", () => {
  test("captures the quote with surrounding context", () => {
    const anchor = anchorOn(ENGLISH, "hope grows less", "en");
    expect(anchor.quote.exact).toBe("hope grows less");
    expect(anchor.quote.prefix.endsWith("is that ")).toBe(true);
    expect(anchor.quote.suffix.startsWith(" when")).toBe(true);
  });

  test("rejects an empty or out-of-range selection", () => {
    expect(() => createAnchor(ENGLISH, "en", 5, 5)).toThrow(RangeError);
    expect(() => createAnchor(ENGLISH, "en", 0, ENGLISH.length + 1)).toThrow(RangeError);
  });
});

describe("resolveAnchor", () => {
  test("uses the stored position when the text is unchanged", () => {
    const anchor = anchorOn(ARABIC, "نُقْصانُ الرَّجاءِ", "ar");
    expect(resolveAnchor(ARABIC, anchor)).toEqual({ ...anchor.position, method: "position" });
  });

  test("follows the quote when text is inserted before it", () => {
    const anchor = anchorOn(ENGLISH, "hope grows less", "en");
    const edited = ENGLISH.replace("Among the signs", "Truly, among the clear signs");
    const resolved = resolveAnchor(edited, anchor);
    expect(resolved?.method).toBe("quote");
    expect(edited.slice(resolved?.start, resolved?.end)).toBe("hope grows less");
  });

  test("picks the repeated phrase whose context matches", () => {
    const text = "veils Him, since He is near. veils Him, since He is manifest.";
    const anchor = anchorOn(text, "veils Him", "en", 1);
    const edited = `Ask: ${text}`;
    const resolved = resolveAnchor(edited, anchor);
    expect(resolved?.start).toBe(edited.lastIndexOf("veils Him"));
  });

  test("survives a change of vowelling inside the quote", () => {
    const anchor = anchorOn(ARABIC, "عَلى العَمَلِ", "ar");
    const revowelled = ARABIC.replace("عَلى العَمَلِ", "عَلَى العَمَلِ");
    const resolved = resolveAnchor(revowelled, anchor);
    expect(resolved?.method).toBe("fuzzy");
    expect(revowelled.slice(resolved?.start, resolved?.end)).toBe("عَلَى العَمَلِ");
  });

  test("keeps the final letter's harakat inside a fuzzy match", () => {
    const anchor = anchorOn(ARABIC, "الزَّلَلِ", "ar");
    const revowelled = ARABIC.replace("الزَّلَلِ", "الزّلَلِ");
    const resolved = resolveAnchor(revowelled, anchor);
    expect(revowelled.slice(resolved?.start, resolved?.end)).toBe("الزّلَلِ");
  });

  test("survives a space inside the quote becoming a line break", () => {
    const prose = ENGLISH.replace("\n", " ");
    const anchor = anchorOn(prose, "deeds is that hope", "en");
    const resolved = resolveAnchor(ENGLISH, anchor);
    expect(resolved).toEqual({ ...anchor.position, method: "fuzzy" });
  });

  test("survives a line break inside the quote becoming a space", () => {
    const anchor = anchorOn(ENGLISH, "deeds\nis that hope", "en");
    const prose = `Truly, ${ENGLISH.replace("\n", " ")}`;
    const resolved = resolveAnchor(prose, anchor);
    expect(prose.slice(resolved?.start, resolved?.end)).toBe("deeds is that hope");
  });

  test("returns null when the quote is gone", () => {
    const anchor = anchorOn(ENGLISH, "lapse", "en");
    expect(resolveAnchor(ENGLISH.replace("lapse", "slip"), anchor)).toBeNull();
  });
});
