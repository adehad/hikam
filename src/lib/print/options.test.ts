import { describe, expect, test } from "bun:test";
import { fromSearchParams, toSearchParams } from "./options.ts";

describe("print options", () => {
  test("round-trip through the query string", () => {
    const options = {
      set: "3, 6, 21",
      size: "16:9",
      theme: "dark",
      annotations: true,
      notes: false,
    } as const;
    expect(fromSearchParams(toSearchParams(options))).toEqual(options);
  });

  test("fall back to the defaults for missing or unknown values", () => {
    expect(fromSearchParams(new URLSearchParams("size=legal&theme=sepia"))).toEqual({
      set: "",
      size: "4:3",
      theme: "light",
      annotations: false,
      notes: false,
    });
  });
});
