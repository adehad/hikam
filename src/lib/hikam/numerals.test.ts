import { describe, expect, test } from "bun:test";
import { romanNumeral } from "./numerals.ts";

describe("romanNumeral", () => {
  test.each([
    [1, "I"],
    [4, "IV"],
    [6, "VI"],
    [9, "IX"],
    [14, "XIV"],
    [40, "XL"],
    [99, "XCIX"],
    [188, "CLXXXVIII"],
    [264, "CCLXIV"],
  ])("%i is %s", (n, roman) => {
    expect(romanNumeral(n)).toBe(roman);
  });

  test("refuses numbers it cannot write", () => {
    expect(() => romanNumeral(0)).toThrow(RangeError);
    expect(() => romanNumeral(1.5)).toThrow(RangeError);
  });
});
