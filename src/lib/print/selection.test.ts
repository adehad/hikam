import { describe, expect, test } from "bun:test";
import { describeSelection, parseSelection } from "./selection.ts";

const AVAILABLE = Array.from({ length: 264 }, (_, i) => i + 1);

describe("parseSelection", () => {
  test("reads one number, a range, a list and all", () => {
    expect(parseSelection("12", AVAILABLE)).toEqual({ ok: true, numbers: [12] });
    expect(parseSelection("1-4", AVAILABLE)).toEqual({ ok: true, numbers: [1, 2, 3, 4] });
    expect(parseSelection("3, 6 21,46", AVAILABLE)).toEqual({ ok: true, numbers: [3, 6, 21, 46] });
    expect(parseSelection(" ALL ", AVAILABLE)).toEqual({ ok: true, numbers: AVAILABLE });
  });

  test("keeps the order given and drops repeats", () => {
    expect(parseSelection("46, 3, 2–4, 3", AVAILABLE)).toEqual({
      ok: true,
      numbers: [46, 3, 2, 4],
    });
  });

  test("rejects empty input, unknown numbers, backwards ranges and words", () => {
    expect(parseSelection("  ", AVAILABLE).ok).toBe(false);
    expect(parseSelection("0", AVAILABLE).ok).toBe(false);
    expect(parseSelection("260-270", AVAILABLE).ok).toBe(false);
    expect(parseSelection("12-3", AVAILABLE).ok).toBe(false);
    expect(parseSelection("first", AVAILABLE).ok).toBe(false);
  });
});

describe("describeSelection", () => {
  test("collapses ascending runs", () => {
    expect(describeSelection([1, 2, 3, 7, 9, 10])).toBe("1-3, 7, 9-10");
    expect(describeSelection([46, 3])).toBe("46, 3");
    expect(describeSelection([])).toBe("");
  });
});
