import { describe, expect, test } from "bun:test";
import type { Commentator } from "../../schema/commentary-work.ts";
import { formatLifespan } from "./works.ts";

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
