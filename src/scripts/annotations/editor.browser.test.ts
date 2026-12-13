import { afterAll, beforeAll, beforeEach, expect, setDefaultTimeout, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, devices, type Browser, type Page } from "@playwright/test";
import { clauseLines } from "../../lib/text/clauses.ts";

/*
 * Loads the aphorism page scripts as the signed-in master, against an API
 * answered in memory, and drives click-to-edit, the translator's note and
 * the annotate tools.
 */

const ROOT = resolve(import.meta.dir, "../../..");
const ENGLISH = "Give yourself rest from planning: do not take it on yourself.";
const ARABIC = "أَرِحْ نَفْسَكَ مِنَ التَّدْبيرِ.";

type Api = {
  en: string | null;
  note: { note: string | null; createdAt: number } | null;
  commentaries: unknown[];
  posts: Array<{ path: string; body: unknown }>;
};

setDefaultTimeout(20_000);

let api: Api;
let dir: string;
let browser: Browser;
let server: ReturnType<typeof Bun.serve>;

function html(script: string, css: string, notes: string | null): string {
  const data = JSON.stringify({
    id: "hikmah-004",
    number: 4,
    arabic: ARABIC,
    english: { text: ENGLISH, translator: "Dr Yusuf Chaudhary", notes },
  });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head>
<body><header class="topbar"><button type="button" data-editor-toggle hidden></button>
<button type="button" data-editor-logout hidden></button></header>
<main><article class="folio" data-folio style="position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 20.5rem"><div class="text-block">
<div class="headpiece-bar" data-headpiece-bar style="position: sticky; top: var(--topbar-height); z-index: 2; height: 4rem; background: var(--paper)"></div>
<div style="height: 400px"></div>
<div class="master-tools" data-master-tools hidden></div>
<div class="hikmah-text">
  <div class="base-text" data-base="ar"><p lang="ar" dir="rtl" data-anchor-lang="ar">${ARABIC}</p></div>
  <figure class="base-text" data-base="en"><p data-anchor-lang="en">${ENGLISH}</p>
    <figcaption data-translator></figcaption></figure>
  <p data-english-pending hidden>English translation forthcoming.</p>
</div>
<div data-legend hidden></div></div>
<aside class="margin"><section class="hashiya" id="hashiya" tabindex="-1" hidden></section>
<section class="translator-note" data-translator-note ${notes === null ? "hidden" : ""}>
  <h2>Translator's note</h2><p data-translator-note-text>${notes ?? ""}</p></section>
<button type="button" data-translator-note-open ${notes === null ? "hidden" : ""}>Translator's note</button>
<nav data-note-index hidden><ol></ol></nav></aside>
<svg data-leader></svg></article></main>
<div style="height: 2000px"></div>
<script type="application/json" id="hikmah-data">${data}</script>
<script type="module">${script}</script></body></html>`;
}

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "hikam-editor-"));
  const entry = join(dir, "entry.ts");
  writeFileSync(
    entry,
    `import { initAphorismPage } from ${JSON.stringify(join(import.meta.dir, "page.ts"))};\n` +
      `void initAphorismPage();\n`,
  );
  const bundle = await Bun.build({ entrypoints: [entry], target: "browser", format: "esm" });
  if (!bundle.success) throw new AggregateError(bundle.logs, "bundle failed");
  const script = (await bundle.outputs.find((o) => o.kind === "entry-point")?.text()) ?? "";
  const css = ["tokens.css", "base.css", "layout.css", "annotations.css", "editor.css"]
    .map((file) => readFileSync(join(ROOT, "src/styles", file), "utf8"))
    .join("\n");

  server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      const url = new URL(request.url);
      const path = url.pathname;
      if (path === "/api/auth/session") return json({ authenticated: true });
      if (path === "/api/hikam/hikmah-004/text") {
        const en = api.en === null ? null : revision(api.en);
        return json({ ar: null, en, translatorNote: api.note });
      }
      if (path === "/api/hikam/hikmah-004/commentaries") {
        const segments = api.commentaries;
        return json({ works: segments.length > 0 ? [{ workId: "hawashi", segments }] : [] });
      }
      if (path === "/api/hikam/hikmah-004/review-questions") return json({ questions: [] });
      if (request.method !== "GET") {
        const body: unknown = await request.json();
        api.posts.push({ path, body });
        if (path === "/api/hikam/hikmah-004/text/en") {
          api.en = (body as { text: string }).text;
          return json({ id: 1, changed: true }, 201);
        }
        if (path === "/api/hikam/hikmah-004/translator-note") {
          const note = (body as { note: string }).note.trim() || null;
          api.note = { note, createdAt: 1 };
          return json({ note, changed: true }, 201);
        }
        if (path === "/api/commentaries") {
          const input = body as { workId: string; kind: string; anchors: unknown; body: unknown };
          api.commentaries.push({
            id: "note1",
            hikmahId: "hikmah-004",
            workId: input.workId,
            position: 0,
            kind: input.kind,
            anchors: input.anchors,
            body: input.body,
            bodyText: "",
            createdAt: 1,
            updatedAt: 1,
          });
          return json({ id: "note1" }, 201);
        }
      }
      if (path !== "/") return new Response(null, { status: 404 });
      const notes = url.searchParams.get("notes");
      return new Response(html(script, css, notes), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    },
  });
  browser = await chromium.launch();
});

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

function revision(text: string) {
  return { id: 1, text, translator: "Dr Yusuf Chaudhary", note: null, createdAt: 1 };
}

beforeEach(() => {
  api = { en: null, note: null, commentaries: [], posts: [] };
});

afterAll(async () => {
  await browser?.close();
  await server?.stop(true);
  rmSync(dir, { recursive: true, force: true });
});

type Tool = "annotate" | "text";

/** Opens with the Edit text tool unless `tool` says otherwise; null stores no choice. */
async function open(
  options: {
    notes?: string;
    editing?: boolean;
    clock?: boolean;
    phone?: boolean;
    tool?: Tool | null;
  } = {},
): Promise<Page> {
  const page = await browser.newPage(
    options.phone ? devices["Pixel 7"] : { viewport: { width: 1280, height: 900 } },
  );
  if (options.clock) await page.clock.install();
  await page.addInitScript(
    ([editing, tool]) => {
      localStorage.setItem("hikam-editor", "1");
      if (!editing) localStorage.setItem("hikam-editing", "off");
      if (tool) localStorage.setItem("hikam-edit-tool", tool);
    },
    [options.editing ?? true, options.tool === undefined ? "text" : options.tool] as const,
  );
  const query = options.notes === undefined ? "" : `?notes=${encodeURIComponent(options.notes)}`;
  await page.goto(`${server.url}${query}`);
  await page.locator("[data-master-tools]:not([hidden])").waitFor({ state: "attached" });
  if (options.phone) {
    await page.evaluate(() => document.querySelector(".hikmah-text")!.scrollIntoView());
  }
  return page;
}

async function wordPoint(page: Page, lang: "ar" | "en", word: string) {
  return page.evaluate(
    (target) => {
      const p = document.querySelector(`[data-anchor-lang="${target.lang}"]`)!;
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      let text = walker.nextNode() as Text;
      while (!text.data.includes(target.word)) text = walker.nextNode() as Text;
      const range = document.createRange();
      const at = text.data.indexOf(target.word);
      range.setStart(text, at + 1);
      range.setEnd(text, at + 2);
      const box = range.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    },
    { lang, word },
  );
}

async function clickWord(page: Page, lang: "ar" | "en", word: string, clicks = 1) {
  const point = await wordPoint(page, lang, word);
  await page.mouse.click(point.x, point.y, { clickCount: clicks });
}

/**
 * Selects `phrase`, or the characters `from` to `to` inside it, with no
 * pointer events, as the browser does at the end of a long press.
 */
async function selectWord(
  page: Page,
  lang: "ar" | "en",
  phrase: string,
  from = 0,
  to = phrase.length,
) {
  await page.evaluate(
    (target) => {
      const p = document.querySelector(`[data-anchor-lang="${target.lang}"]`)!;
      const at = p.textContent!.indexOf(target.phrase);
      // The phrase may run across the lines' text nodes.
      const point = (offset: number): [Text, number] => {
        const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode() as Text; ; node = walker.nextNode() as Text) {
          if (offset <= node.data.length) return [node, offset];
          offset -= node.data.length;
        }
      };
      document
        .getSelection()!
        .setBaseAndExtent(...point(at + target.from), ...point(at + target.to));
    },
    { lang, phrase, from, to },
  );
}

/** The words the draft highlight paints, in the order its spans were set. */
async function draftQuotes(page: Page): Promise<string[]> {
  return page.evaluate(() => [...(CSS.highlights.get("note-draft") ?? [])].map(String));
}

/** Waits for the draft to paint exactly `quotes`. */
async function draftIs(page: Page, quotes: string[]): Promise<void> {
  await page.waitForFunction(
    (want) =>
      JSON.stringify([...(CSS.highlights.get("note-draft") ?? [])].map(String).toSorted()) ===
      JSON.stringify(want.toSorted()),
    quotes,
  );
}

/** Starts a draft on `word`, then selects `next` so the bar offers Replace and Add. */
async function draftThenSelect(
  page: Page,
  first: { lang: "ar" | "en"; word: string },
  next: { lang: "ar" | "en"; word: string },
) {
  await selectWord(page, first.lang, first.word);
  await draftIs(page, [first.word]);
  await selectWord(page, next.lang, next.word);
  await page.locator(".draft-prompt:not([hidden])").waitFor();
}

/** Whether an inline editor was open once the page had handled the click that `act` makes. */
async function editorOpenAfterClick(page: Page, act: () => Promise<void>): Promise<boolean> {
  await page.evaluate(() => {
    delete document.body.dataset["editorAfterClick"];
    window.addEventListener(
      "click",
      () => {
        const editing = document.querySelector(".inline-editor-field") !== null;
        document.body.dataset["editorAfterClick"] = String(editing);
      },
      { once: true },
    );
  });
  await act();
  const body = page.locator("body[data-editor-after-click]");
  await body.waitFor({ state: "attached" });
  return (await body.getAttribute("data-editor-after-click")) === "true";
}

async function tapCentre(page: Page, selector: string) {
  const box = (await page.locator(selector).boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

test("a click on the English opens it for editing in place, and Ctrl+Enter saves", async () => {
  const page = await open();
  await clickWord(page, "en", "planning");
  const field = page.locator(".inline-editor-field");
  await field.waitFor();
  expect(await page.locator('[data-anchor-lang="en"]').isHidden()).toBe(true);
  const caret = await field.evaluate((f: HTMLTextAreaElement) => f.selectionStart);
  expect(Math.abs(caret - ENGLISH.indexOf("planning") - 1)).toBeLessThanOrEqual(1);

  await field.press("Control+End");
  await field.pressSequentially(" Revised.");
  await field.press("Control+Enter");
  await field.waitFor({ state: "detached" });
  expect(api.posts.at(-1)?.body).toMatchObject({ text: `${ENGLISH} Revised.` });
  await page.waitForFunction(
    (text) => document.querySelector('[data-anchor-lang="en"]')?.textContent === text,
    clauseLines(`${ENGLISH} Revised.`),
  );
  await page.close();
});

test("Enter breaks the English into lines of the translator's, which replace the clause lines", async () => {
  const page = await open();
  await clickWord(page, "en", "planning");
  const field = page.locator(".inline-editor-field");
  await field.waitFor();
  const at = ENGLISH.indexOf(" from planning");
  await field.evaluate((f: HTMLTextAreaElement, i) => f.setSelectionRange(i, i + 1), at);
  await field.press("Enter");
  await field.press("Control+Enter");
  await field.waitFor({ state: "detached" });
  const lined = `${ENGLISH.slice(0, at)}\n${ENGLISH.slice(at + 1)}`;
  expect(api.posts.at(-1)?.body).toMatchObject({ text: lined });
  await page.waitForFunction(
    (text) => document.querySelector('[data-anchor-lang="en"]')?.textContent === text,
    lined,
  );
  await page.close();
});

test("the Arabic draws its stops as fāṣilas but keeps and edits the plain text", async () => {
  const page = await open();
  const arabic = page.locator('[data-anchor-lang="ar"]');
  await page.locator('[data-anchor-lang="ar"] .fasila').waitFor({ state: "attached" });
  expect(await arabic.textContent()).toBe(ARABIC);
  await clickWord(page, "ar", "نَفْسَكَ");
  const field = page.locator(".inline-editor-field");
  await field.waitFor();
  expect(await field.inputValue()).toBe(ARABIC);
  await page.close();
});

test("Escape discards edits only when pressed twice", async () => {
  const page = await open();
  await clickWord(page, "ar", "نَفْسَكَ");
  const field = page.locator(".inline-editor-field");
  await field.waitFor();
  await field.pressSequentially("x");
  await field.press("Escape");
  expect(await field.isVisible()).toBe(true);
  await field.press("Escape");
  await field.waitFor({ state: "detached" });
  expect(api.posts).toEqual([]);
  await page.close();
});

test("a double-click in Annotate mode starts a draft, which Write turns into a ḥāshiya", async () => {
  const page = await open({ tool: "annotate" });
  await clickWord(page, "en", "planning", 2);
  await draftIs(page, ["planning"]);
  expect(await page.locator(".inline-editor-field").count()).toBe(0);
  const bar = page.getByRole("region", { name: "Draft ḥāshiya" });
  expect(await bar.locator('.draft-row[data-lang="en"]').textContent()).toContain("planning");
  expect(await bar.locator('.draft-row[data-lang="ar"]').textContent()).toContain("none");
  await bar.getByRole("button", { name: "Write the ḥāshiya" }).click();
  const editor = page.locator(".composer-editor");
  await editor.waitFor();
  await editor.pressSequentially("On planning.");
  await editor.press("Control+Enter");
  await page.locator(".note-marker").waitFor();
  const posted = api.posts.at(-1)?.body as { anchors: Array<{ quote: { exact: string } }> };
  expect(posted.anchors.map((a) => a.quote.exact)).toEqual(["planning"]);
  expect(await draftQuotes(page)).toEqual([]);
  expect(await bar.isHidden()).toBe(true);
  await page.close();
});

test("a selection inside words becomes a draft of the whole words", async () => {
  const page = await open({ tool: "annotate" });
  await selectWord(page, "en", "yourself rest", 3, 10);
  await draftIs(page, ["yourself rest"]);
  await page.close();
});

test("Replace swaps the span of the selection's language", async () => {
  const page = await open({ tool: "annotate" });
  await draftThenSelect(page, { lang: "en", word: "rest" }, { lang: "en", word: "planning" });
  await page.getByRole("button", { name: "Replace the English span with the selection" }).click();
  await draftIs(page, ["planning"]);
  expect(await page.locator(".draft-prompt").isHidden()).toBe(true);
  await page.close();
});

test("Add in the same language unions the spans", async () => {
  const page = await open({ tool: "annotate" });
  await draftThenSelect(page, { lang: "en", word: "planning" }, { lang: "en", word: "rest" });
  await page.getByRole("button", { name: "Add the selection to the English span" }).click();
  await draftIs(page, ["rest from planning"]);
  await page.close();
});

test("Add in the other language pairs it, and Write opens the composer on both", async () => {
  const page = await open({ tool: "annotate" });
  await draftThenSelect(page, { lang: "en", word: "planning" }, { lang: "ar", word: "التَّدْبيرِ" });
  await page.getByRole("button", { name: "Add the Arabic selection as the pair" }).click();
  await draftIs(page, ["planning", "التَّدْبيرِ"]);
  await page.getByRole("button", { name: "Write the ḥāshiya" }).click();
  const anchors = page.locator(".composer-anchors");
  await anchors.getByText("التَّدْبيرِ").waitFor();
  expect(await anchors.textContent()).toContain("planning");
  const editor = page.locator(".composer-editor");
  await editor.pressSequentially("On planning.");
  await editor.press("Control+Enter");
  await page.locator(".note-marker").first().waitFor();
  const posted = api.posts.at(-1)?.body as {
    anchors: Array<{ lang: string; quote: { exact: string } }>;
  };
  expect(posted.anchors.map((a) => [a.lang, a.quote.exact])).toEqual([
    ["ar", "التَّدْبيرِ"],
    ["en", "planning"],
  ]);
  await page.close();
});

test("a pair's one-word span can be removed, and the last span cannot", async () => {
  const page = await open({ tool: "annotate" });
  await draftThenSelect(page, { lang: "en", word: "planning" }, { lang: "ar", word: "التَّدْبيرِ" });
  await page.getByRole("button", { name: "Add the Arabic selection as the pair" }).click();
  await draftIs(page, ["planning", "التَّدْبيرِ"]);
  await page.getByRole("button", { name: "Remove the Arabic span" }).click();
  await draftIs(page, ["planning"]);
  expect(await page.getByRole("button", { name: "Remove the English span" }).count()).toBe(0);
  expect(await page.getByRole("button", { name: "Drop the last English word" }).isDisabled()).toBe(
    true,
  );
  await page.close();
});

test("Replace in the other language starts the draft again", async () => {
  const page = await open({ tool: "annotate" });
  await draftThenSelect(page, { lang: "en", word: "planning" }, { lang: "ar", word: "نَفْسَكَ" });
  await page.getByRole("button", { name: "Replace the draft with the selection" }).click();
  await draftIs(page, ["نَفْسَكَ"]);
  await page.close();
});

test("nudges move each end of a span by whole vowelled words", async () => {
  const page = await open({ tool: "annotate" });
  await selectWord(page, "ar", "نَفْسَكَ", 2, 5);
  await draftIs(page, ["نَفْسَكَ"]);
  const bar = page.locator(".draft-bar");
  expect(await bar.getByRole("button", { name: "Drop the first Arabic word" }).isDisabled()).toBe(
    true,
  );
  await bar.getByRole("button", { name: "Add the Arabic word after" }).click();
  await draftIs(page, ["نَفْسَكَ مِنَ"]);
  const before = bar.getByRole("button", { name: "Add the Arabic word before" });
  await before.focus();
  await page.keyboard.press("Enter");
  await draftIs(page, ["أَرِحْ نَفْسَكَ مِنَ"]);
  expect(await before.isDisabled()).toBe(true);
  const dropFirst = bar.getByRole("button", { name: "Drop the first Arabic word" });
  expect(await dropFirst.evaluate((b) => b === document.activeElement)).toBe(true);
  await bar.getByRole("button", { name: "Drop the last Arabic word" }).click();
  await draftIs(page, ["أَرِحْ نَفْسَكَ"]);
  await page.close();
});

test("Escape closes the bar but keeps the draft, and a click on it brings the bar back", async () => {
  const page = await open({ tool: "annotate" });
  await selectWord(page, "en", "planning");
  await draftIs(page, ["planning"]);
  const bar = page.locator(".draft-bar");
  await page.keyboard.press("Escape");
  await bar.waitFor({ state: "hidden" });
  expect(await draftQuotes(page)).toEqual(["planning"]);
  await page.getByRole("button", { name: "Show the draft ḥāshiya" }).waitFor();
  await clickWord(page, "en", "planning");
  await bar.waitFor();
  await bar.getByRole("button", { name: "Discard the draft" }).click();
  await bar.waitFor({ state: "hidden" });
  expect(await draftQuotes(page)).toEqual([]);
  await page.close();
});

test("cancelling the composer returns to the draft", async () => {
  const page = await open({ tool: "annotate" });
  await selectWord(page, "en", "planning");
  await draftIs(page, ["planning"]);
  await page.getByRole("button", { name: "Write the ḥāshiya" }).click();
  await page.locator(".composer-editor").waitFor();
  await page.locator(".draft-bar").waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.locator(".draft-bar").waitFor();
  await draftIs(page, ["planning"]);
  await page.close();
});

test("on a phone a tap focuses the editor within the tap, so iOS shows the keyboard", async () => {
  const page = await open({ phone: true });
  await page.evaluate(() => {
    window.addEventListener("click", () => {
      const focused = document.activeElement?.matches(".inline-editor-field") ?? false;
      document.body.dataset["focusedInTap"] = String(focused);
    });
  });
  const point = await wordPoint(page, "en", "planning");
  await page.touchscreen.tap(point.x, point.y);
  expect(await page.locator("body").getAttribute("data-focused-in-tap")).toBe("true");
  await page.close();
});

test("on a phone a long press starts a draft that stays drawn once the selection clears", async () => {
  const page = await open({ phone: true, tool: "annotate" });
  const point = await wordPoint(page, "en", "planning");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.synthesizeTapGesture", {
    ...point,
    duration: 800,
    tapCount: 1,
    gestureSourceType: "touch",
  });
  expect(await page.locator(".inline-editor-field").count()).toBe(0);
  await selectWord(page, "en", "planning");
  await draftIs(page, ["planning"]);
  expect(await page.evaluate(() => document.getSelection()?.isCollapsed)).toBe(true);

  const bar = page.locator(".draft-bar");
  const box = (await bar.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  expect(box.y).toBeGreaterThan(viewport.height / 2);
  const write = bar.getByRole("button", { name: "Write the ḥāshiya" });
  expect((await write.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await write.getByText("Write").isVisible()).toBe(true);

  await tapCentre(page, '.draft-bar [aria-label="Write the ḥāshiya"]');
  const editor = page.locator(".composer-editor");
  await editor.waitFor();
  await editor.pressSequentially("On planning.");
  await editor.press("Control+Enter");
  await page.locator(".note-marker").waitFor();
  const posted = api.posts.at(-1)?.body as { anchors: Array<{ quote: { exact: string } }> };
  expect(posted.anchors[0]?.quote.exact).toBe("planning");
  await page.close();
});

test("on a phone a tap on the Replace button keeps the selection it replaces with", async () => {
  const page = await open({ phone: true, tool: "annotate" });
  await draftThenSelect(page, { lang: "en", word: "rest" }, { lang: "en", word: "planning" });
  await tapCentre(page, '.draft-bar [aria-label="Replace the English span with the selection"]');
  await draftIs(page, ["planning"]);
  await page.close();
});

test("on a phone a tap on a word offers it to the open draft, and a tap with no draft does nothing", async () => {
  const page = await open({ phone: true, tool: "annotate" });
  const planning = await wordPoint(page, "en", "planning");
  await page.touchscreen.tap(planning.x, planning.y);
  expect(await page.locator(".draft-bar").isHidden()).toBe(true);
  await selectWord(page, "en", "rest");
  await draftIs(page, ["rest"]);
  await page.touchscreen.tap(planning.x, planning.y);
  await page.locator(".draft-prompt:not([hidden])").waitFor();
  await tapCentre(page, '.draft-bar [aria-label="Add the selection to the English span"]');
  await draftIs(page, ["rest from planning"]);
  const arabic = await wordPoint(page, "ar", "التَّدْبيرِ");
  await page.touchscreen.tap(arabic.x, arabic.y);
  await tapCentre(page, '.draft-bar [aria-label="Add the Arabic selection as the pair"]');
  await draftIs(page, ["rest from planning", "التَّدْبيرِ"]);
  await page.close();
});

test("a new selection is settled before the draft can be written, and can be left aside", async () => {
  const page = await open({ tool: "annotate" });
  await draftThenSelect(page, { lang: "en", word: "rest" }, { lang: "en", word: "planning" });
  const write = page.getByRole("button", { name: "Write the ḥāshiya" });
  expect(await write.isHidden()).toBe(true);
  await page.getByRole("button", { name: "Leave the draft as it is" }).click();
  await write.waitFor();
  await draftIs(page, ["rest"]);
  expect(await page.evaluate(() => document.getSelection()?.isCollapsed)).toBe(true);
  await page.close();
});

test("on a phone a selection is not taken while the finger that made it is still down", async () => {
  const page = await open({ phone: true, tool: "annotate", clock: true });
  await page.evaluate(() => {
    document.body.dataset["changes"] = "0";
    document.addEventListener("selectionchange", () => {
      document.body.dataset["changes"] = String(Number(document.body.dataset["changes"]) + 1);
    });
  });
  const changed = (times: number) => page.locator(`body[data-changes="${times}"]`).waitFor();
  const point = await wordPoint(page, "en", "planning");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  await selectWord(page, "en", "planning");
  await changed(1);
  await page.clock.runFor(600);
  expect(await draftQuotes(page)).toEqual([]);
  await selectWord(page, "en", "from planning");
  await changed(2);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.clock.runFor(600);
  expect(await draftQuotes(page)).toEqual(["from planning"]);
  await page.close();
});

test("on a phone a closed bar leaves a pill that brings the bar and the draft back from far down the page", async () => {
  const page = await open({ phone: true, tool: "annotate" });
  await selectWord(page, "en", "planning");
  await draftIs(page, ["planning"]);
  await tapCentre(page, '.draft-bar [aria-label="Close the draft bar"]');
  await page.locator(".draft-bar").waitFor({ state: "hidden" });
  await page.evaluate(() => window.scrollBy(0, 1500));
  const pill = page.getByRole("button", { name: "Show the draft ḥāshiya" });
  const box = (await pill.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await tapCentre(page, ".draft-pill");
  const bar = (await page.locator(".draft-bar").boundingBox())!;
  await page.waitForFunction((foot) => {
    const [range] = CSS.highlights.get("note-draft") ?? [];
    const word = (range as Range | undefined)?.getBoundingClientRect();
    return word !== undefined && word.top > 0 && word.bottom < foot;
  }, bar.y);
  await page.close();
});

test("on a phone a quote too long for the bar keeps its first and last words", async () => {
  const page = await open({ phone: true, tool: "annotate" });
  const shown = clauseLines(ENGLISH).slice(0, -1);
  await selectWord(page, "en", shown);
  await draftIs(page, [shown]);
  expect(await page.locator('.draft-row[data-lang="en"] .draft-quote').textContent()).toBe(
    "Give … yourself",
  );
  await page.close();
});

test("on a phone with the Edit text tool a tap on a selection clears it without opening the editor", async () => {
  const page = await open({ phone: true });
  await selectWord(page, "en", "planning");
  const point = await wordPoint(page, "en", "yourself");
  const opened = await editorOpenAfterClick(page, () => page.touchscreen.tap(point.x, point.y));
  expect(opened).toBe(false);
  await page.close();
});

test("the edit hint says tap on a touch screen", async () => {
  const page = await open({ phone: true });
  expect(await page.locator(".master-hint").textContent()).toContain("Tap the text to edit it");
  await page.close();
});

test("the annotate hint names the long press on a touch screen", async () => {
  const page = await open({ phone: true, tool: "annotate" });
  expect(await page.locator(".master-hint").textContent()).toContain("Press and hold a word");
  await page.close();
});

test("edit mode starts with the Annotate tool, where a click on the text opens no editor", async () => {
  const page = await open({ tool: null });
  const annotate = page.getByRole("button", { name: "Annotate", exact: true });
  const text = page.getByRole("button", { name: "Edit text" });
  expect(await annotate.getAttribute("aria-pressed")).toBe("true");
  expect(await text.getAttribute("aria-pressed")).toBe("false");
  expect(await page.locator(".master-hint").textContent()).toContain("Select words");
  expect(await editorOpenAfterClick(page, () => clickWord(page, "en", "planning"))).toBe(false);
  expect(await page.locator(".add-note").isVisible()).toBe(false);
  await page.close();
});

test("the tool switch is exclusive and remembered", async () => {
  const page = await open({ tool: null });
  const annotate = page.getByRole("button", { name: "Annotate", exact: true });
  const text = page.getByRole("button", { name: "Edit text" });
  await text.click();
  expect(await text.getAttribute("aria-pressed")).toBe("true");
  expect(await annotate.getAttribute("aria-pressed")).toBe("false");
  await clickWord(page, "en", "planning");
  await page.locator(".inline-editor-field").waitFor();
  await page.reload();
  await page.locator("[data-master-tools]:not([hidden])").waitFor({ state: "attached" });
  expect(await text.getAttribute("aria-pressed")).toBe("true");
  await annotate.click();
  expect(await page.evaluate(() => localStorage.getItem("hikam-edit-tool"))).toBe("annotate");
  await page.close();
});

test("on a phone in Annotate mode a tap on the text never opens the editor", async () => {
  const page = await open({ phone: true, tool: "annotate" });
  const point = await wordPoint(page, "en", "planning");
  const opened = await editorOpenAfterClick(page, () => page.touchscreen.tap(point.x, point.y));
  expect(opened).toBe(false);
  await page.close();
});

async function saveEnglish(page: Page): Promise<void> {
  await clickWord(page, "en", "planning");
  const field = page.locator(".inline-editor-field");
  await field.press("Control+End");
  await field.pressSequentially(" Revised.");
  await field.press("Control+Enter");
  await page.getByRole("status").filter({ hasText: "Text saved." }).waitFor();
}

test("a save's status fades after a few seconds", async () => {
  const page = await open({ clock: true });
  await saveEnglish(page);
  await page.clock.runFor(4000);
  await page.locator(".composer-status.is-fading").waitFor({ state: "attached" });
  await page.waitForFunction(
    () => document.querySelector("[data-master-status]")?.textContent === "",
  );
  await page.close();
});

test("with reduced motion the status goes without fading", async () => {
  const page = await open({ clock: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await saveEnglish(page);
  await page.clock.runFor(4000);
  const status = page.locator("[data-master-status]");
  expect(await status.textContent()).toBe("");
  expect(await status.getAttribute("class")).not.toContain("is-fading");
  await page.close();
});

test("with editing switched off the text is not editable", async () => {
  const page = await open({ editing: false });
  expect(await editorOpenAfterClick(page, () => clickWord(page, "en", "planning"))).toBe(false);
  expect(await page.locator(".add-note").isVisible()).toBe(false);
  await page.close();
});

test("a translator's note can be added where there is none, and edited in place", async () => {
  const page = await open();
  await page.getByRole("button", { name: "Add a translator's note" }).click();
  const field = page.locator(".translator-note .inline-editor-field");
  await field.pressSequentially("A first note.");
  await field.press("Enter");
  await field.waitFor({ state: "detached" });
  expect(api.posts.at(-1)).toEqual({
    path: "/api/hikam/hikmah-004/translator-note",
    body: { note: "A first note." },
  });
  const text = page.locator("[data-translator-note-text]");
  expect(await text.textContent()).toBe("A first note.");

  await text.click();
  await field.press("Control+End");
  await field.pressSequentially(" More.");
  await field.press("Enter");
  await field.waitFor({ state: "detached" });
  expect(await text.textContent()).toBe("A first note. More.");
  await page.close();
});

test("removing the note leaves the empty state", async () => {
  const page = await open({ notes: "An old note." });
  await page.locator("[data-translator-note-text]").click();
  await page.getByRole("button", { name: "Remove the note" }).click();
  await page.locator(".add-note:not([hidden])").waitFor();
  expect(api.note).toEqual({ note: null, createdAt: 1 });
  await page.close();
});

test("an empty margin is hidden for reading and shown for editing", async () => {
  const page = await open({ editing: false });
  const margin = page.locator(".margin");
  expect(await margin.isVisible()).toBe(false);
  await page.locator("[data-editor-toggle]").click();
  await page.locator(".add-note").waitFor();
  expect(await margin.isVisible()).toBe(true);
  await page.close();
});

test("a translator's note added in edit mode keeps the margin for reading", async () => {
  const page = await open();
  await page.getByRole("button", { name: "Add a translator's note" }).click();
  const field = page.locator(".translator-note .inline-editor-field");
  await field.pressSequentially("A first note.");
  await field.press("Enter");
  await field.waitFor({ state: "detached" });
  await page.locator("[data-editor-toggle]").click();
  await page.locator("html:not([data-editing])").waitFor({ state: "attached" });
  expect(await page.locator(".margin").isVisible()).toBe(true);
  await page.close();
});
