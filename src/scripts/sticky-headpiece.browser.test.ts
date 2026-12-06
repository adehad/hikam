import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";

/*
 * Loads the sticky headpiece script into a page with the site's layout and
 * headpiece-bar CSS, and checks what sticking does to the text below it and
 * to an anchor jump.
 */

const ROOT = resolve(import.meta.dir, "../..");

let dir: string;
let browser: Browser;
let server: ReturnType<typeof Bun.serve>;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "hikam-headpiece-"));
  const entry = join(dir, "entry.ts");
  writeFileSync(
    entry,
    `import { initStickyHeadpiece } from ${JSON.stringify(join(import.meta.dir, "sticky-headpiece.ts"))};\n` +
      `initStickyHeadpiece();\n`,
  );
  const bundle = await Bun.build({ entrypoints: [entry], target: "browser" });
  const script = await bundle.outputs[0]?.text();
  const css = ["tokens.css", "base.css", "layout.css", "headpiece-bar.css"]
    .map((file) => readFileSync(join(ROOT, "src/styles", file), "utf8"))
    .join("\n");
  const lines = Array.from({ length: 80 }, (_, i) => `<p id="line-${i}">Line ${i}</p>`).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css}
.text-block { --pad-inline: 2.5rem; padding: 1.6rem var(--pad-inline); overflow-anchor: none; }
.headpiece { --crop-x: 0; --crop-w: 600; margin: 0 0 0.4rem; }
.sarlawh-frame { display: block; overflow: hidden; }
.sarlawh { display: block; width: calc(100% * 600 / var(--crop-w)); height: auto; margin-inline-start: calc(-100% * var(--crop-x) / var(--crop-w)); }
</style></head>
<body><div class="app"><header class="topbar">Top</header>
<main id="main"><div class="text-block">
<div class="headpiece-sentinel" data-headpiece-sentinel></div>
<div class="headpiece-bar" data-headpiece-bar>
<h1 class="headpiece"><span class="sarlawh-frame"><svg class="sarlawh" viewBox="0 0 600 96"><rect width="600" height="96" fill="navy"/></svg></span></h1>
<nav class="pager"></nav></div>
<div class="headpiece-give" data-headpiece-give></div>
<p style="margin-top: 1em">After the headpiece</p>
${lines}</div></main></div><script>${script}</script></body></html>`;
  server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () => new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } }),
  });
  browser = await chromium.launch();
});

afterAll(async () => {
  await browser?.close();
  await server?.stop(true);
  rmSync(dir, { recursive: true, force: true });
});

async function open(width: number): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
  await page.goto(server.url.href);
  return page;
}

/** The document offset of a line of text: unchanged if sticking moved nothing. */
const lineOffset = (page: Page, n: number) =>
  page.evaluate(
    (id) => document.getElementById(id)!.getBoundingClientRect().top + window.scrollY,
    `line-${n}`,
  );

for (const width of [1440, 390]) {
  test(`at ${width}px the text keeps its place when the headpiece sticks and shrinks`, async () => {
    const page = await open(width);
    const before = await lineOffset(page, 10);
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForFunction(() =>
      document.querySelector("[data-headpiece-bar]")!.hasAttribute("data-stuck"),
    );
    const after = await lineOffset(page, 10);
    const { frame, scale } = await page.evaluate(() => ({
      frame: document.querySelector(".sarlawh-frame")!.getBoundingClientRect().height,
      scale: document.querySelector(".sarlawh")!.getBoundingClientRect().width / 600,
    }));
    await page.close();

    expect(Math.abs(after - before)).toBeLessThan(1);
    expect(frame).toBeLessThan(50);
    // The headpiece title is set at 34 user units; cropping rather than scaling keeps it legible.
    expect(34 * scale).toBeGreaterThanOrEqual(20);
  });

  test(`at ${width}px an anchor jump lands below the stuck headpiece`, async () => {
    const page = await open(width);
    await page.evaluate(() => (location.hash = "#line-40"));
    await page.waitForFunction(() =>
      document.querySelector("[data-headpiece-bar]")!.hasAttribute("data-stuck"),
    );
    const { target, barBottom } = await page.evaluate(() => ({
      target: document.getElementById("line-40")!.getBoundingClientRect().top,
      barBottom: document.querySelector("[data-headpiece-bar]")!.getBoundingClientRect().bottom,
    }));
    await page.close();

    expect(target).toBeGreaterThanOrEqual(barBottom);
  });
}
