import { afterAll, beforeAll, expect, setDefaultTimeout, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";
import { createAnchor } from "../lib/anchors/anchor.ts";
import { workSearchText } from "../lib/commentary/filter.ts";
import { commentaryWorks } from "../lib/commentary/works.ts";
import { surahsFromKfgqpc } from "../lib/quran/kfgqpc.ts";
import type { Language } from "../schema/anchor.ts";

/*
 * Loads the aphorism page with its commentary panel against an API answered
 * in memory, and checks how the panel's works and layouts reach the text and
 * the margin.
 */

const ROOT = resolve(import.meta.dir, "../..");
const ENGLISH = "Give yourself rest from planning: do not take it on yourself.";
const ARABIC = "أَرِحْ نَفْسَكَ مِنَ التَّدْبيرِ.";
const TEXTS: Record<Language, string> = { ar: ARABIC, en: ENGLISH };

setDefaultTimeout(20_000);

let posts: Array<{ path: string; body: unknown }> = [];
let orders: unknown[] = [];
let orderStatus = 204;
let dir: string;
let browser: Browser;
let server: ReturnType<typeof Bun.serve>;
let surahs: ReturnType<typeof surahsFromKfgqpc>;

function anchor(lang: Language, exact: string) {
  const start = TEXTS[lang].indexOf(exact);
  return createAnchor(TEXTS[lang], lang, start, start + exact.length);
}

function segment(
  workId: string,
  id: string,
  position: number,
  text: string,
  anchors: ReturnType<typeof anchor>[] | null,
) {
  return {
    id,
    hikmahId: "hikmah-004",
    workId,
    position,
    kind: anchors === null ? "prose" : "note",
    anchors,
    body: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] },
    bodyText: text,
    createdAt: 1,
    updatedAt: 1,
  };
}

const WORKS = [
  {
    workId: "ajiba",
    segments: [
      segment("ajiba", "a-prose", 0, "Planning is the soul's claim to its own affairs.", null),
      segment("ajiba", "a-note", 1, "Rest is the fruit of surrender, the Ḥikam teach.", [
        anchor("en", "rest"),
      ]),
    ],
  },
  {
    workId: "sharnubi",
    segments: [segment("sharnubi", "s-prose", 0, "في تَرْكِ التَّدْبيرِ راحةُ القلب.", null)],
  },
  {
    workId: "hawashi",
    segments: [segment("hawashi", "h-note", 0, "A margin note.", [anchor("ar", "نَفْسَكَ")])],
  },
];

/** The menu offers the available works, as CommentaryPanel.astro does. */
const menuWorks = commentaryWorks.filter((work) => work.available);

function workOption(work: (typeof menuWorks)[number]): string {
  return `<li id="work-option-${work.id}" role="option" aria-selected="false" data-work-id="${work.id}"
data-language="${work.language}" data-search="${workSearchText(work)}">
<span class="work-name">${work.commentator.shortName}</span>
<span data-filtered-tag hidden>hidden by filter</span></li>`;
}

/** What the page is served: every work's segments, or the works whose commentary the site lacks. */
let served = { works: WORKS, uncovered: [] as string[] };

function article(id: string, lang: Language): string {
  const covered = String(!served.uncovered.includes(id));
  return `<article data-work="${id}" data-language="${lang}" data-covered="${covered}" hidden><p data-work-note hidden></p>
<div class="work-text work-body" lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}" data-work-body></div></article>`;
}

function html(script: string, css: string): string {
  const data = JSON.stringify({
    id: "hikmah-004",
    number: 4,
    arabic: ARABIC,
    english: { text: ENGLISH, translator: "Dr Yusuf Chaudhary", notes: null },
  });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css}</style></head>
<body><header class="topbar"><button type="button" data-editor-toggle hidden></button>
<button type="button" data-editor-logout hidden></button></header>
<main><article class="folio" data-folio style="position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 20.5rem"><div class="text-block">
<div class="master-tools" data-master-tools hidden></div>
<div class="hikmah-text">
  <div data-base="ar"><p lang="ar" dir="rtl" data-anchor-lang="ar">${ARABIC}</p></div>
  <figure data-base="en"><p data-anchor-lang="en">${ENGLISH}</p><figcaption data-translator></figcaption></figure>
  <p data-english-pending hidden></p>
</div>
<div data-legend hidden></div>
<button type="button" class="commentary-toggle" aria-expanded="false" data-commentary-toggle>Commentaries</button></div>
<aside class="margin"><section class="hashiya" id="hashiya" tabindex="-1" hidden></section>
<nav data-note-index hidden><h2></h2><ol></ol></nav></aside>
<svg data-leader></svg></article>
<section id="commentary" class="commentary-panel" hidden>
<div class="work-pick">
<button type="button" popovertarget="work-menu" data-work-button><span data-current="name"></span></button>
<span class="search-chip" data-search-chip hidden>
<button type="button" popovertarget="work-menu" data-search-again><span data-search-term></span>
<span data-search-count></span><span data-search-count-label></span></button>
<button type="button" data-search-clear>×</button></span>
<p role="status" data-search-status></p></div>
<div id="work-menu" popover>
<form><input id="commentary-query" type="search" role="combobox" autofocus></form>
<div role="listbox"><ul data-work-list>${menuWorks.map(workOption).join("")}</ul>
<ul data-text-search hidden><li id="text-search-option" role="option" data-text-search-option>
Search the commentaries for “<bdi data-text-search-term></bdi>”</li></ul>
<ul data-passages hidden></ul></div>
<p data-commentary-status></p></div>
<form data-commentary-filter>
  <input type="radio" name="language" value="all" checked><input type="radio" name="language" value="ar">
</form>
<div data-commentary-layout>
  <input type="radio" name="commentary-layout" value="attached" checked>
  <input type="radio" name="commentary-layout" value="full">
</div>
<button type="button" data-commentary-close>Close</button>
${article("sharnubi", "ar")}${article("ajiba", "en")}
</section></main>
<script type="application/json" id="hikmah-data">${data}</script>
<script type="module">${script}</script></body></html>`;
}

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "hikam-commentary-"));
  const entry = join(dir, "entry.ts");
  writeFileSync(
    entry,
    `import { initAphorismPage } from ${JSON.stringify(join(import.meta.dir, "annotations/page.ts"))};\n` +
      `import { initCommentaryPanel } from ${JSON.stringify(join(import.meta.dir, "commentary.ts"))};\n` +
      `void initAphorismPage(initCommentaryPanel);\n`,
  );
  const bundle = await Bun.build({ entrypoints: [entry], target: "browser", format: "esm" });
  if (!bundle.success) throw new AggregateError(bundle.logs, "bundle failed");
  const script = (await bundle.outputs.find((o) => o.kind === "entry-point")?.text()) ?? "";
  surahs = surahsFromKfgqpc(
    JSON.parse(readFileSync(join(ROOT, "data/quran/hafsData_v2-0.json"), "utf8")),
  );
  const css = ["tokens.css", "base.css", "layout.css", "annotations.css", "commentary.css"]
    .map((file) => readFileSync(join(ROOT, "src/styles", file), "utf8"))
    .join("\n");
  server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      const path = new URL(request.url).pathname;
      if (path === "/api/auth/session") return Response.json({ authenticated: true });
      if (path === "/api/hikam/hikmah-004/review-questions")
        return Response.json({ questions: [] });
      if (path === "/api/hikam/hikmah-004/text") return Response.json({ ar: null, en: null });
      if (path === "/api/hikam/hikmah-004/commentaries")
        return Response.json({ works: served.works });
      if (request.method === "PUT" && path === "/api/hikam/hikmah-004/commentaries/ajiba/order") {
        orders.push(await request.json());
        return orderStatus === 204
          ? new Response(null, { status: 204 })
          : Response.json({ error: "the database is busy" }, { status: orderStatus });
      }
      if (request.method === "POST" && path === "/api/commentaries") {
        posts.push({ path, body: await request.json() });
        return Response.json({ id: "new" }, { status: 201 });
      }
      const surah = /^\/quran\/(\d+)\.json$/.exec(path)?.[1];
      if (surah) return Response.json(surahs[Number(surah) - 1]);
      if (path !== "/") return new Response(null, { status: 404 });
      return new Response(html(script, css), {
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

/** Opens the page; with `fonts`, it loads the site's web fonts, which the other tests do without. */
async function open(hash = "", panel?: object, master = false, fonts = false): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  if (fonts) {
    await page.route("**/fonts/*", (route) =>
      route.fulfill({ path: join(ROOT, "public", new URL(route.request().url()).pathname) }),
    );
  }
  if (master) {
    await page.addInitScript(() => {
      localStorage.setItem("hikam-editor", "1");
      localStorage.setItem("hikam-edit-tool", "annotate");
    });
  }
  if (panel) {
    await page.addInitScript((state) => {
      localStorage.setItem("hikam-commentary-panel", state);
    }, JSON.stringify(panel));
  }
  await page.goto(`${server.url}${hash}`);
  await page.locator(".note-marker").first().waitFor();
  return page;
}

/** The note ids marked on the text. */
function marked(page: Page): Promise<string[]> {
  return page.$$eval(".note-marker", (markers) =>
    markers.map((m) => (m as HTMLElement).dataset["noteId"] ?? ""),
  );
}

function shownSegments(page: Page): Promise<string[]> {
  return page.$$eval("[data-work]:not([hidden]) .segment", (nodes) =>
    nodes.filter((n) => n.checkVisibility()).map((n) => n.id),
  );
}

test("a work's notes take the ḥawāshī's place on the text in the attached layout, and give it back", async () => {
  const page = await open();
  expect(await marked(page)).toEqual(["h-note"]);

  await page.click("[data-commentary-toggle]");
  await page.click("[data-work-button]");
  await page.click("#work-option-ajiba");
  expect(await marked(page)).toEqual(["a-note"]);
  expect(await shownSegments(page)).toEqual(["segment-a-prose"]);

  await page.check('input[value="full"]');
  expect(await marked(page)).toEqual(["h-note"]);
  expect(await shownSegments(page)).toEqual(["segment-a-prose", "segment-a-note"]);
  expect(await page.textContent("#segment-a-note .c-lemma")).toBe("rest");

  await page.check('input[value="attached"]');
  await page.click("[data-commentary-close]");
  expect(await marked(page)).toEqual(["h-note"]);
  await page.close();
});

test("a work the site has yet to prepare on the aphorism says so", async () => {
  served = { works: WORKS.filter((w) => w.workId !== "ajiba"), uncovered: ["ajiba"] };
  try {
    const page = await open("", { open: true, work: "ajiba", layout: "full" });
    const note = page.locator('[data-work="ajiba"] [data-work-note]');
    await note.waitFor();
    expect(await note.textContent()).toBe("Not yet prepared for this aphorism.");
    await page.close();
  } finally {
    served = { works: WORKS, uncovered: [] };
  }
});

test("a remembered work the menu does not offer gives way to the first it does", async () => {
  const page = await open("", { open: true, work: "buti", layout: "full" });
  expect(await page.getAttribute("#work-option-sharnubi", "aria-selected")).toBe("true");
  expect(await page.textContent('[data-current="name"]')).toBe("al-Sharnūbī");
  await page.close();
});

test("the work menu is searched and chosen from the keyboard, and gives focus back", async () => {
  const page = await open("", { open: true, work: "ajiba", layout: "attached" });
  const active = () => page.getAttribute("#commentary-query", "aria-activedescendant");
  const onButton = () =>
    page.evaluate(() => document.activeElement?.hasAttribute("data-work-button"));
  await page.focus("[data-work-button]");
  await page.keyboard.press("ArrowDown");
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("commentary-query");
  expect(await active()).toBe("work-option-ajiba");
  await page.keyboard.press("ArrowUp");
  expect(await active()).toBe("work-option-sharnubi");
  await page.keyboard.press("Escape");
  expect(await page.isHidden("#work-menu")).toBe(true);
  expect(await onButton()).toBe(true);

  await page.keyboard.press("Enter");
  await page.keyboard.type("sharnubi");
  expect(await page.isHidden("#work-option-ajiba")).toBe(true);
  expect(await active()).toBe("work-option-sharnubi");
  await page.keyboard.press("Enter");
  expect(await page.isHidden("#work-menu")).toBe(true);
  expect(await page.getAttribute("#work-option-sharnubi", "aria-selected")).toBe("true");
  expect(await page.textContent('[data-current="name"]')).toBe("al-Sharnūbī");
  expect(await marked(page)).toEqual([]);
  expect(await onButton()).toBe(true);
  await page.close();
});

/** The ids of the menu's options a reader can see. */
function shownOptions(page: Page): Promise<string[]> {
  return page.$$eval("#work-menu [role=option]", (nodes) =>
    nodes.filter((n) => n.checkVisibility()).map((n) => n.id),
  );
}

function hits(page: Page): Promise<string[]> {
  return page.$$eval("[data-work]:not([hidden]) mark.commentary-hit", (marks) =>
    marks.map((m) => m.textContent ?? ""),
  );
}

const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("hikam-commentary-panel") ?? "{}"));

test("the search finds works first, and the commentaries' text when no work matches", async () => {
  const page = await open("", { open: true, work: "ajiba", layout: "attached" });
  await page.click("[data-work-button]");
  await page.fill("#commentary-query", "ajiba");
  expect(await shownOptions(page)).toEqual(["work-option-ajiba", "work-option-ajiba-ar"]);

  await page.fill("#commentary-query", "soul");
  expect(await shownOptions(page)).toEqual(["passage-a-prose"]);
  expect(await page.textContent("#passage-a-prose mark")).toBe("soul");
  expect(await page.textContent("[data-commentary-status]")).toBe("1 passage on this aphorism");

  const nothing = async (q: string) => {
    await page.fill("#commentary-query", q);
    expect(await shownOptions(page)).toEqual([]);
    expect(await page.getAttribute("#commentary-query", "aria-expanded")).toBe("false");
    expect(await page.textContent("[data-commentary-status]")).toBe(
      "Nothing in the commentaries matches.",
    );
  };
  await nothing("nowhere");
  await nothing("ʿ ـ");
  await page.close();
});

test("the commentaries' text, once asked for, stays until it finds nothing and works do", async () => {
  const page = await open("", { open: true, work: "ajiba", layout: "attached" });
  await page.click("[data-work-button]");
  await page.fill("#commentary-query", "hikam");
  expect(await shownOptions(page)).toEqual([
    ...menuWorks.map((w) => `work-option-${w.id}`),
    "text-search-option",
  ]);
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  expect(await page.isVisible("#work-menu")).toBe(true);
  expect(await shownOptions(page)).toEqual(["passage-a-note"]);

  await page.fill("#commentary-query", "hikam ajiba");
  expect(await shownOptions(page)).toEqual(["work-option-ajiba", "work-option-ajiba-ar"]);
  await page.fill("#commentary-query", "hikam");
  expect(await shownOptions(page)).toEqual(["passage-a-note"]);
  await page.close();
});

test("a note found in the attached layout opens in the margin, marked, and the layout stays", async () => {
  const page = await open("", { open: true, work: "ajiba", layout: "attached" });
  await page.click("[data-work-button]");
  await page.fill("#commentary-query", "hikam");
  await page.click("#text-search-option");
  await page.keyboard.press("Enter");
  await page.locator("#hashiya:not([hidden])").waitFor();
  expect(await page.textContent("#hashiya mark.commentary-hit")).toBe("Ḥikam");
  expect(await page.textContent("[data-search-count]")).toBe("1");
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("hashiya");
  expect(await page.isChecked('input[value="attached"]')).toBe(true);
  expect((await stored(page)).layout).toBe("attached");

  await page.check('input[value="full"]');
  expect(await hits(page)).toEqual(["Ḥikam"]);
  expect(await page.textContent("[data-search-count]")).toBe("1");
  await page.close();
});

test("a chosen passage keeps its words marked, with a count, across works until cleared", async () => {
  const page = await open("", { open: true, work: "sharnubi", layout: "full" });
  await page.click("[data-work-button]");
  await page.fill("#commentary-query", "soul");
  await page.click("#passage-a-prose");
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("segment-a-prose");
  expect(await page.getAttribute("#segment-a-prose", "class")).toContain("segment-found");
  expect(await page.isVisible("[data-search-chip]")).toBe(true);
  expect(await page.textContent("[data-search-term]")).toBe("soul");
  expect(await page.textContent("[data-search-again]")).toContain("1 match");
  expect(await page.textContent("[data-search-status]")).toBe("1 match for soul in Ibn ʿAjība");
  expect(await hits(page)).toEqual(["soul"]);

  await page.click("[data-search-again]");
  expect(await page.isVisible("#work-menu")).toBe(true);
  expect(await page.inputValue("#commentary-query")).toBe("soul");
  expect(
    await page.$eval("#commentary-query", (input) => {
      const field = input as HTMLInputElement;
      return [field.selectionStart, field.selectionEnd];
    }),
  ).toEqual([0, 4]);
  await page.fill("#commentary-query", "sharnubi");
  await page.keyboard.press("Enter");
  expect(await page.textContent("[data-search-count]")).toBe("0");
  expect(await page.textContent("[data-search-status]")).toBe("0 matches for soul in al-Sharnūbī");

  await page.getByRole("button", { name: "Clear the search for soul" }).click();
  expect(await page.isHidden("[data-search-chip]")).toBe(true);
  expect(await page.locator("mark.commentary-hit").count()).toBe(0);
  expect(await page.locator(".segment-found").count()).toBe(0);
  expect(await page.evaluate(() => document.activeElement?.hasAttribute("data-work-button"))).toBe(
    true,
  );
  await page.keyboard.press("Enter");
  expect(await page.inputValue("#commentary-query")).toBe("");
  await page.close();
});

test("the search lists a work the language filter hides, and choosing it lifts the filter", async () => {
  const page = await open("", { open: true, work: "ajiba", layout: "attached" });
  await page.check('input[name="language"][value="ar"]');
  await page.click("[data-work-button]");
  expect(await shownOptions(page)).toEqual(
    menuWorks.filter((w) => w.language === "ar").map((w) => `work-option-${w.id}`),
  );
  await page.fill("#commentary-query", "ajiba");
  expect(await shownOptions(page)).toEqual(["work-option-ajiba", "work-option-ajiba-ar"]);
  expect(await page.isVisible("#work-option-ajiba [data-filtered-tag]")).toBe(true);
  await page.keyboard.press("Enter");
  expect(await page.isChecked('input[name="language"][value="all"]')).toBe(true);
  expect(await page.textContent('[data-current="name"]')).toBe("Ibn ʿAjība");
  await page.close();
});

test("Arabic typed without harakat marks the vowelled words, unless the view hides Arabic", async () => {
  const page = await open();
  await page.click("[data-commentary-toggle]");
  await page.click("[data-work-button]");
  await page.fill("#commentary-query", "التدبير");
  expect(await shownOptions(page)).toEqual(["passage-s-prose"]);
  await page.keyboard.press("Enter");
  expect(await hits(page)).toEqual(["التَّدْبيرِ"]);

  await page.evaluate(() => (document.documentElement.dataset["view"] = "en"));
  await page.click("[data-work-button]");
  await page.fill("#commentary-query", "التدبير");
  expect(await shownOptions(page)).toEqual([]);
  await page.close();
});

test("a segment link opens the panel with its note open in the margin", async () => {
  const page = await open("#segment-a-note");
  await page.locator("#hashiya:not([hidden])").waitFor();
  expect(await page.isVisible("#commentary")).toBe(true);
  expect(await page.textContent("#hashiya .tag")).toContain("Ibn ʿAjība 1");
  await page.close();
});

test("switching commentary off closes the panel and restores the ḥawāshī", async () => {
  const page = await open("", { open: true, work: "ajiba", layout: "attached" });
  await page.waitForFunction(
    () => document.querySelector(".note-marker")?.getAttribute("data-note-id") === "a-note",
  );
  await page.evaluate(() => (document.documentElement.dataset["commentary"] = "off"));
  await page.waitForFunction(
    () => document.querySelector(".note-marker")?.getAttribute("data-note-id") === "h-note",
  );
  expect(await page.isHidden("#commentary")).toBe(true);
  await page.close();
});

test("the master adds prose to the chosen work", async () => {
  posts = [];
  const page = await open("", { open: true, work: "ajiba", layout: "attached" }, true);
  await page.getByRole("button", { name: "Add prose" }).click();
  const editor = page.locator(".prose-composer .composer-editor");
  await editor.pressSequentially("On planning.");
  await page.getByRole("button", { name: "Publish" }).click();
  await page.waitForFunction(() => document.querySelector(".prose-composer") === null);
  expect(posts.map((p) => p.body)).toMatchObject([
    { hikmahId: "hikmah-004", workId: "ajiba", kind: "prose" },
  ]);
  expect(posts[0]?.body).not.toHaveProperty("anchors");
  await page.close();
});

test("in an Arabic work's prose each block runs in the direction of its own words", async () => {
  posts = [];
  const page = await open("", { open: true, work: "sharnubi", layout: "full" }, true);
  await page.getByRole("button", { name: "Add prose" }).click();
  const editor = page.locator(".prose-composer .composer-editor");
  const directions = () =>
    editor.evaluate((root) =>
      [...root.querySelectorAll(":scope > *")].map((block) =>
        block.textContent
          ? getComputedStyle(block).direction
          : `empty ${getComputedStyle(block).direction}`,
      ),
    );
  await editor.pressSequentially("The shaykh said:");
  await editor.press("Enter");
  expect(await directions()).toEqual(["ltr", "empty rtl"]);
  await page.getByRole("button", { name: "Quotation" }).click();
  await editor.pressSequentially("قال الشيخ");
  expect(await directions()).toEqual(["ltr", "rtl", "empty rtl"]);
  expect(await editor.locator("blockquote").count()).toBe(1);
  await page.getByRole("button", { name: "Publish" }).click();
  await page.waitForFunction(() => document.querySelector(".prose-composer") === null);
  expect(posts[0]?.body).toMatchObject({
    workId: "sharnubi",
    body: {
      content: [
        { type: "paragraph", content: [{ text: "The shaykh said:" }] },
        { type: "blockquote", content: [{ type: "paragraph", content: [{ text: "قال الشيخ" }] }] },
      ],
    },
  });
  await page.close();
});

test("an English run in an Arabic work's prose is marked English, left to right", async () => {
  posts = [];
  const page = await open("", { open: true, work: "sharnubi", layout: "full" }, true);
  await page.getByRole("button", { name: "Add prose" }).click();
  const editor = page.locator(".prose-composer .composer-editor");
  await editor.pressSequentially("الصبر ");
  await page.getByRole("button", { name: "English run" }).click();
  await editor.pressSequentially("ṣabr");
  expect(await editor.locator('span[lang="en"][dir="ltr"]').textContent()).toBe("ṣabr");
  await page.getByRole("button", { name: "Publish" }).click();
  await page.waitForFunction(() => document.querySelector(".prose-composer") === null);
  expect(posts[0]?.body).toMatchObject({
    body: {
      content: [{ content: [{ text: "الصبر " }, { text: "ṣabr", marks: [{ type: "english" }] }] }],
    },
  });
  await page.close();
});

test("a verse inserted in an Arabic work's prose is in the Qur'an face, its English caption in the body face", async () => {
  const page = await open("", { open: true, work: "sharnubi", layout: "full" }, true, true);
  await page.getByRole("button", { name: "Add prose" }).click();
  await page.getByRole("button", { name: "Insert a Qur'an verse" }).click();
  await page.getByLabel("To verse").fill("7");
  await page.locator(".verse-preview .ayah-end").nth(6).waitFor();
  await page.getByRole("button", { name: "Insert", exact: true }).click();
  const verse = page.locator(".prose-composer .quran-node");
  await verse.waitFor();
  await page.evaluate(() => document.fonts.ready);

  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument");
  const fontsOf = async (selector: string) => {
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
    return fonts.map((f) => f.familyName);
  };
  // Amiri draws the ornamental brackets, which the Qur'an face lacks.
  expect(await fontsOf(".quran-node .ayah-text")).toEqual(["Amiri", "KFGQPC HAFS Uthmanic Script"]);
  expect(await fontsOf(".quran-node .ayah-cite")).toEqual(["EB Garamond"]);
  await cdp.detach();

  const styles = await verse.evaluate((node) => {
    const style = (selector: string) => getComputedStyle(node.querySelector(selector)!);
    return {
      size: style(".ayah-text").fontSize,
      caption: style("figcaption").direction,
      root: getComputedStyle(document.documentElement).fontSize,
    };
  });
  expect(parseFloat(styles.size)).toBeCloseTo(1.3 * parseFloat(styles.root));
  expect(styles.caption).toBe("ltr");
  await page.close();
});

test("a note written while a work's notes are on the text is a note of that work", async () => {
  posts = [];
  const page = await open("", { open: true, work: "ajiba", layout: "attached" }, true);
  await page.locator("[data-master-tools]:not([hidden])").waitFor({ state: "attached" });
  await page.evaluate(() => {
    const lines = document.querySelector('[data-anchor-lang="en"]')!;
    const walker = document.createTreeWalker(lines, NodeFilter.SHOW_TEXT);
    let text = walker.nextNode() as Text;
    while (!text.data.includes("planning")) text = walker.nextNode() as Text;
    const at = text.data.indexOf("planning");
    document.getSelection()!.setBaseAndExtent(text, at, text, at + "planning".length);
  });
  await page.getByRole("button", { name: "Write the ḥāshiya" }).click();
  expect(await page.textContent("#hashiya .tag")).toBe("New note of Ibn ʿAjība");
  const editor = page.locator(".composer-editor");
  await editor.pressSequentially("On planning.");
  await editor.press("Control+Enter");
  await page.waitForFunction(() => document.querySelector(".composer-editor") === null);
  expect(posts.map((p) => p.body)).toMatchObject([{ workId: "ajiba", kind: "note" }]);
  await page.close();
});

test("the master moves a segment down in the full prose, keeping focus on it", async () => {
  orders = [];
  orderStatus = 204;
  const page = await open("", { open: true, work: "ajiba", layout: "full" }, true);
  const down = page.locator("#segment-a-prose").getByRole("button", { name: "Move down" });
  expect(
    await page.locator("#segment-a-prose").getByRole("button", { name: "Move up" }).isDisabled(),
  ).toBe(true);
  await down.focus();
  await page.keyboard.press("Enter");
  expect(await shownSegments(page)).toEqual(["segment-a-note", "segment-a-prose"]);
  await page.waitForFunction(() => document.activeElement?.closest("#segment-a-prose") !== null);
  expect(await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).toBe(
    "Move up",
  );
  await page.waitForFunction(() => document.querySelector(".move-status")?.textContent !== "");
  expect(orders).toEqual([{ ids: ["a-note", "a-prose"] }]);
  await page.close();
});

test("the search's marks come back after an edit re-renders the work", async () => {
  orders = [];
  orderStatus = 204;
  const page = await open("", { open: true, work: "ajiba", layout: "full" }, true);
  await page.click("[data-work-button]");
  await page.fill("#commentary-query", "soul");
  await page.click("#passage-a-prose");
  await page.locator("#segment-a-prose").getByRole("button", { name: "Move down" }).click();
  expect(await shownSegments(page)).toEqual(["segment-a-note", "segment-a-prose"]);
  expect(await hits(page)).toEqual(["soul"]);
  expect(await page.textContent("[data-search-count]")).toBe("1");
  await page.close();
});

test("a move that fails to save goes back, with the reason beside the segment", async () => {
  orders = [];
  orderStatus = 503;
  const page = await open("", { open: true, work: "ajiba", layout: "full" }, true);
  await page.locator("#segment-a-note").getByRole("button", { name: "Move up" }).click();
  await page.locator("#segment-a-note .move-error").waitFor();
  expect(await shownSegments(page)).toEqual(["segment-a-prose", "segment-a-note"]);
  expect(await page.textContent("#segment-a-note .move-error")).toBe(
    "Not moved: the database is busy",
  );
  expect(await page.evaluate(() => document.activeElement?.closest(".segment")?.id)).toBe(
    "segment-a-note",
  );
  expect(orders).toEqual([{ ids: ["a-note", "a-prose"] }]);
  orderStatus = 204;
  await page.close();
});

test("the moves are only in the full prose", async () => {
  const page = await open("", { open: true, work: "ajiba", layout: "attached" }, true);
  await page.getByRole("button", { name: "Add prose" }).waitFor();
  expect(await page.locator(".segment-move").count()).toBeGreaterThan(0);
  expect(await page.locator(".segment-move:visible").count()).toBe(0);
  await page.close();
});
