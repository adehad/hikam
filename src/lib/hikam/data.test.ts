import { describe, expect, test } from "bun:test";
import { hikam, preview } from "./data.ts";

describe("hikam data", () => {
  test("numbers run from 1 without gaps or repeats", () => {
    expect(hikam.map((h) => h.number)).toEqual(hikam.map((_, i) => i + 1));
  });

  test("each id encodes its number", () => {
    for (const h of hikam) expect(h.id).toBe(`hikmah-${String(h.number).padStart(3, "0")}`);
  });

  test("Arabic contains no Latin letters or stray digits", () => {
    for (const h of hikam) expect(h.arabic).not.toMatch(/[A-Za-z0-9]/);
  });

  test("Arabic has no doubled or edge whitespace", () => {
    for (const h of hikam) expect(h.arabic).toBe(h.arabic.replace(/\s+/g, " ").trim());
  });
});

describe("preview", () => {
  test("keeps short text whole", () => {
    expect(preview("Give yourself rest", 40)).toBe("Give yourself rest");
  });

  test("cuts at a word boundary and marks the cut", () => {
    expect(preview("Give yourself rest from planning: what another has taken on", 24)).toBe(
      "Give yourself rest from…",
    );
  });

  test("flattens line breaks", () => {
    expect(preview("one\ntwo", 40)).toBe("one two");
  });
});
