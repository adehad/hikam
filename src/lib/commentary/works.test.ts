import { describe, expect, test } from "bun:test";
import type { Commentator } from "../../schema/commentary-work.ts";
import { commentaryWorks, commentators, covers, formatLifespan } from "./works.ts";

const died = { ah: 792, ce: 1390 };
const commentator = (born?: Commentator["born"]): Commentator => ({
  name: "x",
  shortName: "x",
  nameArabic: "x",
  ...(born === undefined ? {} : { born }),
  died,
  bio: ["x"],
  bioSources: [{ source: "x" }],
});

describe("formatLifespan", () => {
  test("gives both calendars, Hijri first", () => {
    expect(formatLifespan(commentator({ ah: 733, ce: 1333 }))).toBe("733–792/1333–1390");
  });

  test("marks a birth known only roughly, in the Common Era", () => {
    expect(formatLifespan(commentator({ ce: 1330, circa: true }))).toBe("c. 1330–792/1390");
  });

  test("gives the death alone when the birth is unknown", () => {
    expect(formatLifespan(commentator())).toBe("d. 792/1390");
  });
});

describe("covers", () => {
  test("a work with no coverage covers every aphorism", () => {
    expect(covers({}, 264)).toBe(true);
  });

  test("a work covers the aphorisms of its range, both ends included", () => {
    const work = { coverage: { first: 1, last: 74 } };
    expect([1, 74, 75].map((n) => covers(work, n))).toEqual([true, true, false]);
  });

  test("a work does not cover an aphorism its commentary skips", () => {
    const work = { coverage: { first: 1, last: 264, missing: [61] } };
    expect([60, 61, 62].map((n) => covers(work, n))).toEqual([true, false, true]);
  });
});

test("a commentator with two works is listed once, with both", () => {
  const ibnAjiba = commentators().find((c) => c.commentator.shortName === "Ibn ʿAjība");
  expect(ibnAjiba?.works.map((w) => w.id)).toEqual(["ajiba", "ajiba-ar"]);
  expect(commentators().filter((c) => c.commentator.shortName === "Ibn ʿAjība")).toHaveLength(1);
});

test("every aphorism note is on an aphorism its work covers", () => {
  for (const work of commentaryWorks)
    for (const n of Object.keys(work.aphorismNotes ?? {}))
      expect(covers(work, Number(n)), `${work.id} covers ${n}`).toBe(true);
});
