import { describe, expect, test } from "bun:test";
import { bibliography } from "./sources.ts";

describe("sources", () => {
  test("a bibliography lists each source once, by author without the article", () => {
    const refs = ["zirikli", "kahhala", "zirikli", "jabarti", "brockelmann"].map((source) => ({
      source,
    }));
    expect(bibliography(refs).map((s) => s.id)).toEqual([
      "brockelmann",
      "jabarti",
      "kahhala",
      "zirikli",
    ]);
  });
});
