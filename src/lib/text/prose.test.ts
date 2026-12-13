import { expect, test } from "bun:test";
import { proseParts } from "./prose.ts";

test("starred runs are italic and the rest is plain", () => {
  expect(proseParts("His *Ḥikam* and *Tanwīr* survive.")).toEqual([
    { text: "His ", italic: false },
    { text: "Ḥikam", italic: true },
    { text: " and ", italic: false },
    { text: "Tanwīr", italic: true },
    { text: " survive.", italic: false },
  ]);
});
