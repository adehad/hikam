/**
 * Export aphorisms to PDF through the print view of a local build:
 *
 *   bun run export:pdf -- --set 1-12 --size 4:3 --theme dark [--annotations] [--notes]
 *     [--api <origin>] [--out <file>]
 *
 * The site's newest text revisions and its commentaries come from the API at
 * --api (the deployed site, or `bun run dev:worker`); without it the repository
 * text is used, and --annotations is refused.
 */
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";
import {
  PrintThemeSchema,
  SheetSizeSchema,
  toSearchParams,
  type PrintOptions,
} from "../src/lib/print/options.ts";
import { serveSite } from "./export/serve.ts";

const DIST = "dist";
const LAYOUT_TIMEOUT_MS = 300_000;

const { values } = parseArgs({
  options: {
    set: { type: "string" },
    size: { type: "string", default: "4:3" },
    theme: { type: "string", default: "light" },
    annotations: { type: "boolean", default: false },
    notes: { type: "boolean", default: false },
    api: { type: "string" },
    out: { type: "string" },
  },
});

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (!values.set) fail("--set is required, such as --set 1-12, --set 3,6,21 or --set all");
const size = SheetSizeSchema.safeParse(values.size);
if (!size.success) fail(`--size must be one of ${SheetSizeSchema.options.join(", ")}`);
const theme = PrintThemeSchema.safeParse(values.theme);
if (!theme.success) fail(`--theme must be one of ${PrintThemeSchema.options.join(", ")}`);
if (values.annotations && !values.api) {
  fail(
    "--annotations needs --api <origin>: the deployed site, or http://localhost:8787 from `bun run dev:worker`",
  );
}
if (!existsSync(join(DIST, "export", "print.html")))
  fail("No build found: run `bun run build` first.");

const options: PrintOptions = {
  set: values.set,
  size: size.data,
  theme: theme.data,
  annotations: values.annotations,
  notes: values.notes,
};
const out = values.out ?? join("exports", defaultName(options));

const server = serveSite(DIST, values.api ?? null);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  await page.goto(`${server.url}/export/print?${toSearchParams(options)}`);
  await page.waitForFunction(() => document.documentElement.dataset.exportState, null, {
    timeout: LAYOUT_TIMEOUT_MS,
  });
  const state = await page.evaluate(() => ({
    state: document.documentElement.dataset.exportState,
    api: document.documentElement.dataset.api,
    sheets: Number(document.documentElement.dataset.sheetCount ?? 0),
    clipped: document.documentElement.dataset.clipped ?? "",
    summary: document.querySelector("[data-summary]")?.textContent ?? "",
  }));
  if (state.state !== "ready") fail(state.summary);
  if (options.annotations && state.api !== "ok")
    fail(`Could not load commentaries from ${values.api}.`);
  if (state.clipped) fail(`Text does not fit on sheets ${state.clipped}.`);
  if (state.api !== "ok") console.warn("No site API: using the repository text.");

  mkdirSync(dirname(out), { recursive: true });
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
  console.log(`${out}: ${state.sheets} ${state.sheets === 1 ? "sheet" : "sheets"}`);
} finally {
  await browser.close();
  server.stop();
}

function defaultName(o: PrintOptions): string {
  const set = o.set
    .trim()
    .toLowerCase()
    .replace(/[^0-9a-z]+/g, "_")
    .replace(/^_|_$/g, "");
  const extras = [o.annotations && "annotated", o.notes && "notes"].filter(Boolean);
  return `hikam-${[set, o.size.replace(":", "x"), o.theme, ...extras].join("-")}.pdf`;
}
