import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, type Browser } from "@playwright/test";
import { hikmahByNumber } from "../../lib/hikam/data.ts";
import type { PrintOptions } from "../../lib/print/options.ts";
import { pageCss, type PrintItem } from "./sheets.ts";

/*
 * Lays out real sheets with the export CSS and fonts, prints them to PDF in
 * Chromium, and reads the text layer back with scripts/pdf_text.py: the Arabic
 * must come back letter for letter, harakat included and in order.
 */

const ROOT = resolve(import.meta.dir, "../../..");
const NUMBERS = [6, 48];
const OPTIONS: PrintOptions = {
  set: NUMBERS.join(","),
  size: "4:3",
  theme: "dark",
  annotations: false,
  notes: false,
};

let dir: string;
let browser: Browser;
let server: ReturnType<typeof Bun.serve>;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "hikam-pdf-"));
  const entry = join(dir, "entry.ts");
  writeFileSync(
    entry,
    `import { buildSheets } from ${JSON.stringify(join(import.meta.dir, "sheets.ts"))};\n` +
      `Object.assign(window, { buildSheets });\n`,
  );
  const bundle = await Bun.build({ entrypoints: [entry], target: "browser" });
  const script = await bundle.outputs[0]?.text();
  const css = ["tokens.css", "base.css", "annotations.css", "print.css"]
    .map((file) => readFileSync(join(ROOT, "src/styles", file), "utf8"))
    .join("\n");
  const html = `<!doctype html><html lang="en" data-theme="${OPTIONS.theme}"><head><meta charset="utf-8">
<style>${css}\n${pageCss(OPTIONS)}</style></head><body><main class="sheets"></main>
<script>${script}</script></body></html>`;
  server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const { pathname } = new URL(request.url);
      if (pathname.startsWith("/fonts/"))
        return new Response(Bun.file(join(ROOT, "public", pathname)));
      return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
    },
  });
  browser = await chromium.launch();
});

afterAll(async () => {
  await browser?.close();
  await server?.stop(true);
  rmSync(dir, { recursive: true, force: true });
});

function items(): PrintItem[] {
  return NUMBERS.map((n) => {
    const h = hikmahByNumber(n);
    if (!h) throw new Error(`no aphorism ${n}`);
    const english = h.english && {
      text: h.english.text,
      translator: h.english.translator,
      notes: null,
    };
    return { number: n, arabic: h.arabic, english, commentaries: [] };
  });
}

const flat = (text: string) => text.normalize("NFC").replace(/\s+/g, " ").trim();

test(
  "the Arabic in the exported PDF reads back exactly as the source",
  async () => {
    const page = await browser.newPage();
    await page.goto(server.url.href);
    await page.evaluate(
      async ({ input, options }) => {
        await document.fonts.load("1em Amiri", "ب");
        const root = document.querySelector<HTMLElement>(".sheets");
        const build = (
          window as unknown as { buildSheets: typeof import("./sheets.ts").buildSheets }
        ).buildSheets;
        if (root) build(root, input, options, { headpiece: () => document.createTextNode("") });
      },
      { input: items(), options: OPTIONS },
    );
    const pdf = join(dir, "sheets.pdf");
    await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });

    const run = Bun.spawnSync(["uv", "run", "--quiet", join(ROOT, "scripts/pdf_text.py"), pdf]);
    expect(run.exitCode).toBe(0);
    const pages = (JSON.parse(run.stdout.toString()) as string[]).map(flat);

    expect(pages).toHaveLength(NUMBERS.length);
    items().forEach((item, i) => {
      expect(pages[i]).toContain(flat(item.arabic));
      expect(pages[i]).toContain(flat(item.english?.text ?? ""));
    });
  },
  { timeout: 60_000 },
);
