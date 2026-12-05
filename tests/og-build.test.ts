import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { hikam } from "../src/lib/hikam/data.ts";
import { siteOrigin } from "../src/lib/seo/origin.ts";

const dist = resolve(import.meta.dir, "../dist");
const built = existsSync(resolve(dist, "hikam", "1.html"));

/** Width and height from a JPEG's first start-of-frame segment. */
function jpegSize(path: string): string {
  const bytes = readFileSync(path);
  for (let i = 2; i < bytes.length;) {
    const marker = bytes[i + 1] ?? 0;
    if (marker >= 0xc0 && marker <= 0xc3)
      return `${bytes.readUInt16BE(i + 7)}x${bytes.readUInt16BE(i + 5)}`;
    i += 2 + bytes.readUInt16BE(i + 2);
  }
  throw new Error(`no frame in ${path}`);
}

function metaTags(html: string): Map<string, string> {
  const tags = new Map<string, string>();
  for (const [, key, content] of html.matchAll(
    /<meta (?:property|name)="([^"]+)" content="([^"]*)"/g,
  )) {
    if (key !== undefined && content !== undefined) tags.set(key, content);
  }
  return tags;
}

// Needs `bun run build`; CI runs it after the build.
describe.skipIf(!built)("link previews in the build", () => {
  const origin = siteOrigin(process.env);

  test.each(hikam.map((h) => h.number))("aphorism %d has a card that exists", (number) => {
    const html = readFileSync(resolve(dist, "hikam", `${number}.html`), "utf8");
    const tags = metaTags(html);
    expect(tags.get("og:image")).toBe(`${origin}/og/${number}.jpg`);
    expect(tags.get("og:url")).toBe(`${origin}/hikam/${number}`);
    expect(html).toContain(`<link rel="canonical" href="${origin}/hikam/${number}">`);
    expect(jpegSize(resolve(dist, "og", `${number}.jpg`))).toBe("1200x630");
  });

  test.each(["index", "glossary", "about", "export"])("%s uses the site card", (page) => {
    const tags = metaTags(readFileSync(resolve(dist, `${page}.html`), "utf8"));
    expect(tags.get("og:image")).toBe(`${origin}/og/site.jpg`);
    expect(tags.get("twitter:card")).toBe("summary_large_image");
    expect(jpegSize(resolve(dist, "og", "site.jpg"))).toBe("1200x630");
  });
});
