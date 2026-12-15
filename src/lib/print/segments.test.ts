import { describe, expect, test } from "bun:test";
import { createAnchor } from "../anchors/anchor.ts";
import type { Anchor } from "../../schema/anchor.ts";
import { placeNotes, segmentText } from "./segments.ts";

const AR = "مِنْ عَلامَةِ الاعْتِمادِ عَلى العَمَلِ";
const EN = "A sign of leaning on deeds";

function on(text: string, phrase: string, lang: "ar" | "en"): Anchor {
  const start = text.indexOf(phrase);
  return createAnchor(text, lang, start, start + phrase.length);
}

const texts = { ar: AR, en: EN };

describe("placeNotes", () => {
  test("numbers Arabic anchors by position before English-only ones", () => {
    const items = [
      { id: "en", anchors: [on(EN, "deeds", "en")] },
      { id: "late", anchors: [on(AR, "العَمَلِ", "ar")] },
      { id: "pair", anchors: [on(AR, "عَلامَةِ", "ar"), on(EN, "sign", "en")] },
    ];
    const placed = placeNotes(items, (i) => i.anchors, texts);
    expect(placed.map((n) => [n.item.id, n.number, n.kind])).toEqual([
      ["pair", 1, "pair"],
      ["late", 2, "ar"],
      ["en", 3, "en"],
    ]);
  });

  test("leaves out a note whose quote is gone", () => {
    const gone = on("other words entirely", "words", "en");
    expect(placeNotes([gone], (a) => [a], texts)).toEqual([]);
  });
});

describe("segmentText", () => {
  test("cuts at span edges and keeps the whole text", () => {
    const placed = placeNotes([[on(AR, "عَلامَةِ", "ar")]], (a) => a, texts);
    const segments = segmentText(AR, "ar", placed);
    expect(segments.map((s) => s.text).join("")).toBe(AR);
    const hit = segments.find((s) => s.kinds.length > 0);
    expect(hit?.text).toBe("عَلامَةِ");
    expect(hit?.markers).toEqual([1]);
  });

  test("moves a marker to the end of the word a span ends inside", () => {
    const placed = placeNotes([[on(EN, "lean", "en")]], (a) => a, texts);
    const segments = segmentText(EN, "en", placed);
    expect(segments.map((s) => [s.text, s.kinds, s.markers])).toEqual([
      ["A sign of ", [], []],
      ["lean", ["en"], []],
      ["ing", [], [1]],
      [" on deeds", [], []],
    ]);
  });

  test("marks overlapping spans with both kinds", () => {
    const placed = placeNotes(
      [[on(EN, "sign of leaning", "en")], [on(AR, "مِنْ", "ar"), on(EN, "leaning on", "en")]],
      (a) => a,
      texts,
    );
    const overlap = segmentText(EN, "en", placed).find((s) => s.text === "leaning");
    expect(overlap?.kinds.toSorted()).toEqual(["en", "pair"]);
  });
});
