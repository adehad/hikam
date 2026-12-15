import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";

/* Drives the arrow keys against a headpiece bar whose links only change the hash. */

let dir: string;
let browser: Browser;
let server: ReturnType<typeof Bun.serve>;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "hikam-arrows-"));
  const entry = join(dir, "entry.ts");
  writeFileSync(
    entry,
    `import { initArrowNavigation } from ${JSON.stringify(join(import.meta.dir, "arrow-nav.ts"))};\n` +
      `initArrowNavigation();\n`,
  );
  const bundle = await Bun.build({ entrypoints: [entry], target: "browser" });
  const script = await bundle.outputs[0]?.text();
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body>
<div data-headpiece-bar><a href="#prev" rel="prev">Previous</a><a href="#next" rel="next">Next</a></div>
<p id="text">Some words to select.</p><input id="field"><div id="editable" contenteditable>Edit</div>
<script>${script}</script></body></html>`;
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

async function open(): Promise<Page> {
  const page = await browser.newPage();
  await page.goto(server.url.href);
  return page;
}

const hash = (page: Page) => page.evaluate(() => location.hash);

test("Right follows the next link and Left the previous one", async () => {
  const page = await open();
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(() => location.hash === "#next");
  await page.keyboard.press("ArrowLeft");
  await page.waitForFunction(() => location.hash === "#prev");
  await page.close();
});

test.each(["Shift", "Alt", "Control"])("the arrows are left alone with %s held", async (key) => {
  const page = await open();
  await page.keyboard.press(`${key}+ArrowRight`);
  expect(await hash(page)).toBe("");
  await page.close();
});

test("the arrows are left alone in a field or editable text", async () => {
  const page = await open();
  await page.locator("#field").press("ArrowRight");
  await page.locator("#editable").press("ArrowRight");
  expect(await hash(page)).toBe("");
  await page.close();
});

test("the arrows are left alone over a text selection", async () => {
  const page = await open();
  await page.locator("#text").selectText();
  await page.keyboard.press("ArrowRight");
  expect(await hash(page)).toBe("");
  await page.close();
});

test.each(["<dialog open>Menu</dialog>", '<div class="inline-editor"></div>'])(
  "the arrows are left alone while %s is open",
  async (markup) => {
    const page = await open();
    await page.evaluate((html) => document.body.insertAdjacentHTML("beforeend", html), markup);
    await page.keyboard.press("ArrowRight");
    expect(await hash(page)).toBe("");
    await page.close();
  },
);
