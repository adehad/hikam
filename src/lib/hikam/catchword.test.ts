import { describe, expect, test } from "bun:test";
import { catchword } from "./catchword.ts";

describe("catchword", () => {
  test("is the first two words", () => {
    expect(catchword("إذا فَتَحَ لَكَ وِجْهَةً مِنَ التَّعَرُّفِ")).toBe("إذا فَتَحَ");
  });

  test("drops punctuation that would be left unpaired", () => {
    expect(catchword("الفِكْرَةُ فِكْرَتانِ: فِكْرَةُ تَصْديقٍ")).toBe("الفِكْرَةُ فِكْرَتانِ");
    expect(catchword("﴿لِيُنفِقْ ذُو سَعَةٍ مِن سَعَتِهِ﴾")).toBe("لِيُنفِقْ ذُو");
  });
});
