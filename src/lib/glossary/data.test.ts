import { describe, expect, test } from "bun:test";
import { glossary, termUsage } from "./data.ts";

describe("glossary data", () => {
  test("terms sort by folded transliteration", () => {
    expect(glossary[0]?.slug).toBe("adab");
  });

  test("usage groups aphorisms by rendering, most used first", () => {
    const asbab = termUsage().get("asbab");
    expect(asbab?.map((r) => r.rendering)).toEqual(["the means", "occasions"]);
    expect(asbab?.[1]?.numbers).toEqual([99]);
  });
});
