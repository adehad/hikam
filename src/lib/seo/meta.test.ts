import { describe, expect, test } from "bun:test";
import { absoluteUrl, buildMeta, ogDescription, ogImagePath, pagePath } from "./meta.ts";

describe("ogDescription", () => {
  test("keeps short text whole", () => {
    expect(ogDescription("Times of need\nare   carpets.")).toBe("Times of need are carpets.");
  });

  test("cuts long text at a word boundary with an ellipsis", () => {
    const text = "alpha ".repeat(60);
    const out = ogDescription(text, 50);
    expect(out.endsWith("alpha…")).toBe(true);
    expect(out.length).toBeLessThanOrEqual(51);
  });
});

describe("absoluteUrl and pagePath", () => {
  test("joins a path onto an origin whatever the slashes", () => {
    expect(absoluteUrl("/og/7.jpg", "https://a.example")).toBe("https://a.example/og/7.jpg");
    expect(absoluteUrl("/og/7.jpg", "https://a.example/")).toBe("https://a.example/og/7.jpg");
  });

  test("pages lose .html and trailing slashes", () => {
    expect(pagePath("/hikam/7.html")).toBe("/hikam/7");
    expect(pagePath("/index.html")).toBe("/");
    expect(pagePath("/glossary/")).toBe("/glossary");
    expect(pagePath("/")).toBe("/");
  });
});

describe("buildMeta", () => {
  const origin = "https://add-content-hikam.adehad.workers.dev";
  const { canonical, tags } = buildMeta(
    {
      title: "Aphorism 7 · Al-Ḥikam al-ʿAṭāʾiyya",
      description: "Let not the failure…",
      path: "/hikam/7.html",
      image: ogImagePath(7),
      imageAlt: "Aphorism 7",
    },
    origin,
  );
  const value = (key: string) =>
    tags.find((tag) => tag.property === key || tag.name === key)?.content;

  test("urls are absolute on the build's origin", () => {
    expect(canonical).toBe(`${origin}/hikam/7`);
    expect(value("og:url")).toBe(canonical);
    expect(value("og:image")).toBe(`${origin}/og/7.jpg`);
    expect(value("twitter:image")).toBe(`${origin}/og/7.jpg`);
  });

  test("declares the card and its size", () => {
    expect(value("twitter:card")).toBe("summary_large_image");
    expect(value("og:image:width")).toBe("1200");
    expect(value("og:image:height")).toBe("630");
    expect(value("og:locale:alternate")).toBe("ar_AR");
  });

  test("omits the description tags without a description", () => {
    const bare = buildMeta({ title: "t", path: "/", image: "/og/site.jpg", imageAlt: "a" }, origin);
    expect(bare.tags.some((tag) => tag.property === "og:description")).toBe(false);
  });
});
