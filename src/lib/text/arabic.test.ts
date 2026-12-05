import { describe, expect, test } from "bun:test";
import { MARKED_NAME_OF_GOD, normalizeArabic } from "./arabic.ts";

describe("normalizeArabic", () => {
  test("drops harakat, shadda, sukun and tanwin", () => {
    expect(normalizeArabic("مِنْ عَلامَةِ الاعْتِمادِ عَلى العَمَلِ")).toBe("من علامه الاعتماد علي العمل");
    expect(normalizeArabic("دَليلٌ")).toBe("دليل");
    expect(normalizeArabic("التَّدْبيرِ")).toBe("التدبير");
  });

  test("drops the superscript alif in the name of God", () => {
    expect(normalizeArabic("اللّٰهِ")).toBe("الله");
  });

  test("folds hamza seats, alif maqsura and ta marbuta", () => {
    expect(normalizeArabic("إِرادَتُكَ")).toBe("ارادتك");
    expect(normalizeArabic("أَسْوارَ الأَقْدارِ")).toBe("اسوار الاقدار");
    expect(normalizeArabic("مِرْآةِ")).toBe("مراه");
    expect(normalizeArabic("المُؤْمِنينَ")).toBe("المومنين");
    expect(normalizeArabic("قائِمَةٌ")).toBe("قايمه");
  });

  test("treats decomposed and precomposed hamza alike", () => {
    expect(normalizeArabic("أن")).toBe(normalizeArabic("أن"));
  });

  test("removes tatweel", () => {
    expect(normalizeArabic("الحـكم")).toBe("الحكم");
  });

  test("a vowelled phrase and its bare typing match", () => {
    expect(normalizeArabic("سَوابِقُ الهِمَمِ لا تَخْرِقُ أَسْوارَ الأَقْدارِ")).toBe(
      normalizeArabic("سوابق الهمم لا تخرق اسوار الاقدار"),
    );
  });
});

const marked = (text: string) => new RegExp(MARKED_NAME_OF_GOD).test(text);

describe("MARKED_NAME_OF_GOD", () => {
  test("finds the name with marks on its lām, with or without a prefix", () => {
    for (const text of ["اللّٰهِ", "اللَّهُ", "بِاللّٰهِ", "وللّٰهِ", "لِلَّهِ", "اللَّهُمَّ"]) {
      expect(marked(text), text).toBe(true);
    }
  });

  test("accepts the plain name and words that only share its letters", () => {
    for (const text of ["اللهِ", "بِاللهِ", "لله", "كُلِّهِ", "ظِلِّهِ", "اللَّهْوِ", "دَلَّهُمُ"]) {
      expect(marked(text), text).toBe(false);
    }
  });

  test("search folds the marked and plain name together", () => {
    expect(normalizeArabic("اللّٰهِ")).toBe(normalizeArabic("اللهِ"));
  });
});
