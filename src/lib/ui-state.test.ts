import { expect, test } from "bun:test";
import { isThemeChoice, nextThemeChoice, readCommentaryPanel, readView } from "./ui-state.ts";

test("the theme button cycles auto, light, dark and back", () => {
  expect(nextThemeChoice("auto")).toBe("light");
  expect(nextThemeChoice("light")).toBe("dark");
  expect(nextThemeChoice("dark")).toBe("auto");
});

test("only known choices are accepted from storage", () => {
  expect(isThemeChoice("dark")).toBe(true);
  expect(isThemeChoice("sepia")).toBe(false);
  expect(isThemeChoice(null)).toBe(false);
});

test("a missing or unknown stored view shows both languages", () => {
  expect(readView("ar")).toBe("ar");
  expect(readView(null)).toBe("both");
  expect(readView("fr")).toBe("both");
});

test("the stored commentary panel state falls back field by field", () => {
  const closed = { open: false, work: null, layout: "attached" } as const;
  expect(readCommentaryPanel(null)).toEqual(closed);
  expect(readCommentaryPanel("{not json")).toEqual(closed);
  expect(readCommentaryPanel('{"open":true,"work":"ajiba","layout":"full"}')).toEqual({
    open: true,
    work: "ajiba",
    layout: "full",
  });
  expect(readCommentaryPanel('{"open":"yes","work":3,"layout":"wide"}')).toEqual(closed);
});
