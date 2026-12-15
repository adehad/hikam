import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { SITE } from "../src/lib/site.ts";

const publicDir = resolve(import.meta.dir, "../public");

type Image = { src: string; sizes: string; type: string; form_factor?: string };
const manifest = JSON.parse(readFileSync(resolve(publicDir, "manifest.webmanifest"), "utf8")) as {
  name: string;
  icons: Image[];
  screenshots: Image[];
};

/** Width and height from a PNG's IHDR chunk. */
function pngSize(path: string): string {
  const bytes = readFileSync(path);
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
}

describe("web manifest", () => {
  test.each(
    [...manifest.icons, ...manifest.screenshots]
      .filter((image) => image.type === "image/png")
      .map((image) => [image.src, image] as const),
  )("%s exists at its declared size", (src, image) => {
    expect(pngSize(resolve(publicDir, `.${src}`))).toBe(image.sizes);
  });

  test("is named after the book", () => {
    expect(manifest.name).toBe(SITE.title);
  });

  test("offers screenshots for both form factors", () => {
    const factors = new Set(manifest.screenshots.map((s) => s.form_factor));
    expect([...factors].toSorted()).toEqual(["narrow", "wide"]);
  });
});
