/**
 * Render the link-preview cards into dist/og/ (one per aphorism, plus the site
 * card) from the built site, shaping the Arabic with Chromium.
 *
 * Usage: bun scripts/build-og.ts (after astro build). Cards whose text, template,
 * theme and fonts are unchanged come from .cache/og/.
 */
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium, type Page } from "@playwright/test";
import { hikam } from "../src/lib/hikam/data.ts";
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "../src/lib/seo/meta.ts";
import { SITE } from "../src/lib/site.ts";
import { serveSite } from "./export/serve.ts";
import { CARD_CSS, layoutCard, type CardData } from "./og/card.ts";

const root = resolve(import.meta.dir, "..");
const dist = join(root, "dist");
const cacheDir = join(root, ".cache", "og");
const outDir = join(dist, "og");
const WORKERS = 4;
const JPEG_QUALITY = 88;

if (!existsSync(join(dist, "hikam", "1.html"))) {
  throw new Error("No build found: run astro build first.");
}
mkdirSync(cacheDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

/** Everything a card's pixels depend on besides its own text. */
const sourceHash = createHash("sha256");
for (const file of [
  "scripts/og/card.ts",
  "scripts/build-og.ts",
  "src/components/Headpiece.astro",
  "src/components/Unwan.astro",
  "src/components/Shamsa.astro",
  "src/lib/hikam/islimi.ts",
  "src/lib/hikam/numerals.ts",
  "src/lib/hikam/toranj.ts",
  "src/components/HikmahText.astro",
  "src/components/FasilaText.astro",
  "src/lib/text/arabic.ts",
  "src/styles/tokens.css",
]) {
  sourceHash.update(readFileSync(join(root, file)));
}
for (const font of readdirSync(join(root, "public", "fonts")).toSorted()) {
  sourceHash.update(readFileSync(join(root, "public", "fonts", font)));
}
const shared = sourceHash.digest("hex");

type Job = { name: string; data: CardData };
const site = { title: SITE.title, subtitle: SITE.subtitle, author: SITE.author };
const jobs: Job[] = [
  { name: "site", data: { site, kind: "site" } },
  ...hikam.map((h): Job => ({
    name: String(h.number),
    data: {
      site,
      kind: "hikmah",
      number: h.number,
      total: hikam.length,
      arabic: h.arabic,
      english: h.english?.text,
    },
  })),
];

function cacheKey(job: Job): string {
  return createHash("sha256").update(shared).update(JSON.stringify(job.data)).digest("hex");
}

const started = performance.now();
const server = serveSite(dist, null);
const browser = await chromium.launch();
let rendered = 0;
let cached = 0;

async function renderCard(page: Page, job: Job, target: string): Promise<void> {
  const path = job.data.kind === "hikmah" ? `/hikam/${job.data.number}` : "/";
  await page.goto(`${server.url}${path}`, { waitUntil: "load" });
  await page.evaluate(layoutCard, { data: job.data, css: CARD_CSS });
  await page.screenshot({ path: target, type: "jpeg", quality: JPEG_QUALITY });
}

const queue = [...jobs];
async function worker(): Promise<void> {
  const context = await browser.newContext({
    viewport: { width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT },
    serviceWorkers: "block",
  });
  // The site's own scripts would re-render the page under the card.
  await context.route("**/*.js", (route) => route.abort());
  const page = await context.newPage();
  for (let job = queue.shift(); job; job = queue.shift()) {
    const target = join(outDir, `${job.name}.jpg`);
    const cache = join(cacheDir, `${cacheKey(job)}.jpg`);
    if (existsSync(cache)) {
      copyFileSync(cache, target);
      cached += 1;
    } else {
      // Each worker owns one page, so its cards render in turn.
      // oxlint-disable-next-line no-await-in-loop
      await renderCard(page, job, cache);
      copyFileSync(cache, target);
      rendered += 1;
    }
  }
  await context.close();
}

try {
  await Promise.all(Array.from({ length: WORKERS }, worker));
} finally {
  await browser.close();
  server.stop();
}
const seconds = ((performance.now() - started) / 1000).toFixed(1);
console.log(`og: ${jobs.length} cards, ${rendered} rendered, ${cached} cached, ${seconds}s`);
