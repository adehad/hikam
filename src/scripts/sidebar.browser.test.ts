import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, type Browser } from "@playwright/test";
import { SIDEBAR_KEY } from "../lib/ui-state.ts";

/*
 * Loads the sidebar script into a page with the site's layout CSS at desktop
 * width, under the preview banner, and checks what opening an aphorism scrolls.
 */

const ROOT = resolve(import.meta.dir, "../..");
const COUNT = 264;

let dir: string;
let browser: Browser;
let server: ReturnType<typeof Bun.serve>;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "hikam-sidebar-"));
  const entry = join(dir, "entry.ts");
  writeFileSync(
    entry,
    `import { initSidebar } from ${JSON.stringify(join(import.meta.dir, "sidebar.ts"))};\n` +
      `initSidebar();\n`,
  );
  const bundle = await Bun.build({ entrypoints: [entry], target: "browser" });
  const script = await bundle.outputs[0]?.text();
  const css = ["tokens.css", "base.css", "layout.css"]
    .map((file) => readFileSync(join(ROOT, "src/styles", file), "utf8"))
    .join("\n");
  const page = (current: number) => {
    const items = Array.from(
      { length: COUNT },
      (_, i) =>
        `<li><a href="/hikam/${i + 1}"${i + 1 === current ? ' aria-current="page"' : ""}>` +
        `<span class="toc-number">${i + 1}</span><span class="toc-en">Aphorism ${i + 1}</span></a></li>`,
    ).join("");
    return `<!doctype html><html lang="en"${current === 0 ? ' data-sidebar="collapsed"' : ""}><head><meta charset="utf-8"><style>${css}</style></head>
<body><p class="preview-banner">Preview</p><div class="app">
<header class="topbar"><button id="sidebar-toggle" type="button">Aphorisms</button>
<button class="icon-button search-open" data-search-open type="button">Search</button></header>
<aside class="sidebar" id="sidebar"><div class="sidebar-head"><input id="search-input" type="search"></div><ol class="toc" data-toc>${items}</ol></aside>
<div data-drawer-backdrop hidden></div>
<main id="main" style="min-height: 300vh">Text</main></div>
<script>${script}</script></body></html>`;
  };
  server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const current = Number(new URL(request.url).searchParams.get("current"));
      return new Response(page(current), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    },
  });
  browser = await chromium.launch();
});

afterAll(async () => {
  await browser?.close();
  await server?.stop(true);
  rmSync(dir, { recursive: true, force: true });
});

for (const current of [6, 200]) {
  test(`opening aphorism ${current} scrolls the list, not the window`, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${server.url}?current=${current}`);
    const state = await page.evaluate(() => {
      const list = document.querySelector<HTMLElement>("[data-toc]")!;
      const item = list
        .querySelector<HTMLElement>('[aria-current="page"]')!
        .getBoundingClientRect();
      const box = list.getBoundingClientRect();
      return {
        windowY: window.scrollY,
        itemCentre: item.top + item.height / 2 - box.top,
        listCentre: list.clientHeight / 2,
        listTop: list.scrollTop,
        maxListTop: list.scrollHeight - list.clientHeight,
      };
    });
    await page.close();

    expect(state.windowY).toBe(0);
    if (state.listTop > 0 && state.listTop < state.maxListTop) {
      expect(Math.abs(state.itemCentre - state.listCentre)).toBeLessThan(2);
    }
    if (current === 200) expect(state.listTop).toBeGreaterThan(0);
  });
}

test("search opens a collapsed sidebar at its field without remembering it open", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${server.url}?current=0`);
  await page.click("[data-search-open]");
  const state = await page.evaluate(
    (key) => ({
      collapsed: document.documentElement.dataset["sidebar"] === "collapsed",
      focused: document.activeElement?.id,
      stored: localStorage.getItem(key),
      searchShown:
        getComputedStyle(document.querySelector("[data-search-open]")!).display !== "none",
    }),
    SIDEBAR_KEY,
  );
  await page.click("#sidebar-toggle");
  const afterToggle = await page.evaluate((key) => localStorage.getItem(key), SIDEBAR_KEY);
  await page.close();

  expect(state).toEqual({
    collapsed: false,
    focused: "search-input",
    stored: null,
    searchShown: false,
  });
  expect(afterToggle).toBe("collapsed");
});
