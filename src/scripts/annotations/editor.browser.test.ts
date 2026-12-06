import { afterAll, beforeAll, beforeEach, expect, setDefaultTimeout, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, devices, type Browser, type Page } from "@playwright/test";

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
        return json({ commentaries: api.commentaries });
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
          const input = body as { anchors: unknown; body: unknown };
          api.commentaries.push({
            id: "note1",
            hikmahId: "hikmah-004",
            anchors: input.anchors,
            body: input.body,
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
      const text = p.firstChild as Text;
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

/** Selects a word with no pointer events, as the browser does at the end of a long press. */
async function selectWord(page: Page, lang: "ar" | "en", word: string) {
  await page.evaluate(
    (target) => {
      const text = document.querySelector(`[data-anchor-lang="${target.lang}"]`)!.firstChild!;
      const at = (text as Text).data.indexOf(target.word);
      document.getSelection()!.setBaseAndExtent(text, at, text, at + target.word.length);
    },
    { lang, word },
  );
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
    `${ENGLISH} Revised.`,
  );
  await page.close();
});

test("Enter breaks the English into sense lines, which save and render as lines", async () => {
  const page = await open();
  const figure = page.locator('[data-base="en"]');
  expect(await figure.getAttribute("data-sense-lines")).toBeNull();
  await clickWord(page, "en", "planning");
  const field = page.locator(".inline-editor-field");
  await field.waitFor();
  const at = ENGLISH.indexOf(" do not");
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
  expect(await figure.getAttribute("data-sense-lines")).toBe("");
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

test("a double-click selects a word to annotate instead of opening the editor", async () => {
  const page = await open({ tool: "annotate" });
  await clickWord(page, "en", "planning", 2);
  const tools = page.locator(".selection-tools");
  await tools.waitFor();
  expect(await page.locator(".inline-editor-field").count()).toBe(0);
  await tools.getByRole("button", { name: "Annotate the English" }).click();
  const editor = page.locator(".composer-editor");
  await editor.waitFor();
  await editor.pressSequentially("On planning.");
  await editor.press("Control+Enter");
  await page.locator(".note-marker").waitFor();
  const posted = api.posts.at(-1)?.body as { anchors: Array<{ quote: { exact: string } }> };
  expect(posted.anchors[0]?.quote.exact).toBe("planning");
  await page.close();
});

test("the annotate toolbar stays below the stuck headpiece", async () => {
  const page = await open({ tool: "annotate" });
  await page.evaluate(() => {
    const text = document.querySelector('[data-anchor-lang="en"]')!.getBoundingClientRect();
    const bar = document.querySelector("[data-headpiece-bar]")!.getBoundingClientRect();
    window.scrollBy(0, text.top - bar.bottom - 4);
  });
  await clickWord(page, "en", "planning", 2);
  const tools = page.locator(".selection-tools");
  await tools.waitFor();
  const bar = await page.locator("[data-headpiece-bar]").boundingBox();
  const topbar = await page.locator(".topbar").boundingBox();
  const box = await tools.boundingBox();
  // Stuck: the bar sits right under the top bar.
  expect(bar!.y).toBeCloseTo(topbar!.y + topbar!.height, 0);
  expect(box!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height);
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

test("on a phone a long press selects to annotate instead of opening the editor", async () => {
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

  const tools = page.locator(".selection-tools.is-docked");
  await tools.waitFor();
  const box = (await tools.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  expect(box.y).toBeGreaterThan(viewport.height / 2);
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(await tools.getByText("Annotate").isVisible()).toBe(true);

  await tapCentre(page, '.selection-tools [aria-label="Annotate the English"]');
  const editor = page.locator(".composer-editor");
  await editor.waitFor();
  await editor.pressSequentially("On planning.");
  await editor.press("Control+Enter");
  await page.locator(".note-marker").waitFor();
  const posted = api.posts.at(-1)?.body as { anchors: Array<{ quote: { exact: string } }> };
  expect(posted.anchors[0]?.quote.exact).toBe("planning");
  await page.close();
});

test("on a phone a tap on a selection clears it without opening the editor", async () => {
  const page = await open({ phone: true, tool: "annotate" });
  await selectWord(page, "en", "planning");
  const tools = page.locator(".selection-tools");
  await tools.waitFor();
  const point = await wordPoint(page, "en", "yourself");
  await page.touchscreen.tap(point.x, point.y);
  await tools.waitFor({ state: "hidden" });
  expect(await page.locator(".inline-editor-field").count()).toBe(0);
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
