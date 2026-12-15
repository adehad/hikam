import { describe, expect, test } from "bun:test";
import { foldForSearch } from "../search/fold.ts";
import { matchesQuery, snippet, workSearchText } from "./filter.ts";
import { commentaryWorks } from "./works.ts";

function listed(query: string): string[] {
  return commentaryWorks.filter((w) => matchesQuery(workSearchText(w), query)).map((w) => w.id);
}

describe("matchesQuery", () => {
  test("plain typing finds accented commentator names", () => {
    expect(listed("ajiba")).toEqual(["ajiba", "ajiba-ar"]);
    expect(listed("sharnubi")).toEqual(["sharnubi"]);
  });

  test("matches work titles and Arabic names without their vowelling", () => {
    expect(listed("iqaz himam")).toEqual(["ajiba", "ajiba-ar"]);
    expect(listed("الشرنوبى")).toEqual(["sharnubi"]);
  });

  test("a query with no words to look for matches nothing", () => {
    expect(listed("")).toEqual([]);
    expect(listed("ʿ ' ـ")).toEqual([]);
  });

  test("finds commentary text in either script", () => {
    const english = foldForSearch("Reliance on a thing means to lean on it. The murīd should not.");
    const arabic = foldForSearch("يعني أن من علامات تعويل العامل على عمله أن ينقص رجاؤه");
    expect(matchesQuery(english, "murid")).toBe(true);
    expect(matchesQuery(arabic, "رَجاؤُه")).toBe(true);
    expect(matchesQuery(english, "absent")).toBe(false);
  });
});

test("a snippet is cut around the first match and marks the cuts", () => {
  const text = Array.from({ length: 30 }, (_, i) => `w${i}`).join(" ");
  expect(snippet(text, "w20")).toBe("… w14 w15 w16 w17 w18 w19 w20 w21 w22 w23 w24 w25 …");
  expect(snippet("short text here", "text")).toBe("short text here");
});

test("a snippet for several words shows the stretch that holds most of them", () => {
  const words = Array.from({ length: 40 }, (_, i) => `x${"y".repeat(i)}`);
  words[3] = "alpha";
  words[22] = "beta";
  words[27] = "gamma";
  const text = words.join(" ");
  const cut = (from: number, to: number) => words.slice(from, to).join(" ");
  expect(snippet(text, "alpha beta gamma")).toBe(`… ${cut(19, 31)} …`);
  expect(snippet(text, "alpha gamma")).toBe(`${cut(0, 12)} …`);
});
