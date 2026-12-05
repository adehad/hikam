import {
  BaseTextResponseSchema,
  CommentariesResponseSchema,
  api,
  type Commentary,
} from "../../lib/api-client.ts";
import { romanNumeral, roundel, type Roundel } from "../../lib/hikam/numerals.ts";
import { arabicIndicDigits } from "../../lib/text/arabic.ts";
import { SHEET_SIZES, fromSearchParams, toSearchParams } from "../../lib/print/options.ts";
import { describeSelection, parseSelection } from "../../lib/print/selection.ts";
import { buildSheets, clippedSheets, pageCss, type PrintItem } from "./sheets.ts";

type RepoEntry = {
  id: string;
  number: number;
  arabic: string;
  english: { text: string; translator: string; notes: string | null } | null;
};

const API_CONCURRENCY = 6;
const CSS_PX_PER_INCH = 96;

/**
 * Print view: reads the export options from the query string, takes the newest
 * site revision of each text over the repository text (as the aphorism pages
 * do), loads commentaries when asked, and lays out the sheets. Sets
 * <html data-export-state="ready|error">, data-api="ok|unavailable" and
 * data-clipped (sheet numbers whose text overflows) for the export CLI.
 */
export async function initPrintView(): Promise<void> {
  const root = document.documentElement;
  const summary = required("[data-summary]");
  const printButton = required<HTMLButtonElement>("[data-print]");
  const options = fromSearchParams(new URLSearchParams(location.search));
  required<HTMLAnchorElement>("[data-change]").href = `/export?${toSearchParams(options)}`;

  const entries = JSON.parse(required("#print-data").textContent ?? "[]") as RepoEntry[];
  const selection = parseSelection(
    options.set,
    entries.map((e) => e.number),
  );
  if (!selection.ok) {
    summary.textContent = selection.error;
    summary.classList.add("print-error");
    root.dataset.exportState = "error";
    return;
  }

  const style = document.createElement("style");
  style.textContent = pageCss(options);
  document.head.append(style);

  const byNumber = new Map(entries.map((e) => [e.number, e]));
  const chosen = selection.numbers.flatMap((n) => byNumber.get(n) ?? []);
  const { items, apiOk } = await loadItems(chosen, options.annotations);
  root.dataset.api = apiOk ? "ok" : "unavailable";

  await document.fonts.ready;
  // Fitting measures the text, so every face the sheets use must be in first.
  await Promise.all(
    [
      "1em Amiri",
      "1em 'Aref Ruqaa'",
      "1em 'Uthmanic Hafs'",
      "1em 'EB Garamond'",
      "italic 1em 'EB Garamond'",
      "1em 'Cormorant Garamond'",
    ].map((font) => document.fonts.load(font, "ب a")),
  );
  const sheets = required("[data-sheets]");
  const count = buildSheets(sheets, items, options, { headpiece: headpieceMaker() });

  const size = SHEET_SIZES[options.size];
  const what = `${chosen.length === 1 ? "Aphorism" : "Aphorisms"} ${describeSelection(selection.numbers)}`;
  const notice =
    options.annotations && !apiOk ? " Commentaries could not be loaded from the site." : "";
  summary.textContent = `${what}: ${count} ${size.slide ? "slides" : "pages"}, ${size.label}, ${options.theme}.${notice}`;
  summary.classList.toggle("print-error", notice !== "");
  printButton.disabled = false;
  printButton.addEventListener("click", () => window.print());

  const fitScreen = () => {
    const available = document.documentElement.clientWidth - 32;
    const zoom = Math.min(1, available / (size.width * CSS_PX_PER_INCH));
    sheets.style.setProperty("--screen-zoom", zoom.toFixed(3));
  };
  fitScreen();
  window.addEventListener("resize", fitScreen);
  root.dataset.sheetCount = String(count);
  root.dataset.clipped = clippedSheets(sheets).join(",");
  root.dataset.exportState = "ready";
}

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Copies of the page's one rendered Headpiece, renumbered. The numbering
 * follows the markup of components/Headpiece.astro: the `.title` text and the
 * `.num-roman` and `.num-arabic` roundels sized by `roundel`. Its pattern and
 * gradient go into the document once, where every copy finds them by id.
 */
function headpieceMaker(): (number: number) => Node {
  const template = required<HTMLTemplateElement>("template[data-headpiece]");
  const defs = template.content.querySelector("defs");
  if (defs) {
    const holder = document.createElementNS(SVG_NS, "svg");
    holder.setAttribute("aria-hidden", "true");
    holder.classList.add("headpiece-defs");
    holder.append(defs.cloneNode(true));
    document.body.append(holder);
  }
  return (number) => {
    const copy = template.content.cloneNode(true) as DocumentFragment;
    copy.querySelector("defs")?.remove();
    const label = copy.querySelector(".visually-hidden");
    if (label) label.textContent = `Aphorism ${number}`;
    const title = copy.querySelector(".title");
    if (title) title.textContent = `الحِكْمَةُ\u2002${arabicIndicDigits(number)}`;
    setRoundel(copy.querySelector(".num-roman"), roundel(romanNumeral(number)));
    setRoundel(copy.querySelector(".num-arabic"), roundel(arabicIndicDigits(number)));
    return copy;
  };
}

function setRoundel(text: Element | null, numeral: Roundel): void {
  const rect = text?.parentElement?.querySelector("rect");
  if (!text || !rect) return;
  text.textContent = numeral.text;
  text.setAttribute("font-size", String(numeral.fontSize));
  if (numeral.fit === undefined) {
    text.removeAttribute("textLength");
    text.removeAttribute("lengthAdjust");
  } else {
    text.setAttribute("textLength", String(numeral.fit));
    text.setAttribute("lengthAdjust", "spacingAndGlyphs");
  }
  rect.setAttribute("x", String(-numeral.width / 2));
  rect.setAttribute("width", String(numeral.width));
}

async function loadItems(
  entries: RepoEntry[],
  withCommentaries: boolean,
): Promise<{ items: PrintItem[]; apiOk: boolean }> {
  let apiOk = true;
  const items = await mapLimited(entries, API_CONCURRENCY, async (entry): Promise<PrintItem> => {
    const [texts, commentaries] = await Promise.allSettled([
      api(`/hikam/${entry.id}/text`, BaseTextResponseSchema),
      withCommentaries
        ? api(`/hikam/${entry.id}/commentaries`, CommentariesResponseSchema)
        : Promise.resolve({ commentaries: [] as Commentary[] }),
    ]);
    if (texts.status === "rejected" || commentaries.status === "rejected") apiOk = false;
    const revised =
      texts.status === "fulfilled" ? texts.value : { ar: null, en: null, translatorNote: null };
    const notes = revised.translatorNote
      ? revised.translatorNote.note
      : (entry.english?.notes ?? null);
    const english =
      revised.en || entry.english
        ? {
            text: revised.en?.text ?? entry.english?.text ?? "",
            translator: revised.en?.translator ?? entry.english?.translator ?? "",
            notes,
          }
        : null;
    return {
      number: entry.number,
      arabic: revised.ar?.text ?? entry.arabic,
      english,
      commentaries: commentaries.status === "fulfilled" ? commentaries.value.commentaries : [],
    };
  });
  return { items, apiOk };
}

async function mapLimited<T, R>(
  values: readonly T[],
  limit: number,
  fn: (value: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = Array.from({ length: values.length });
  let next = 0;
  const worker = async (): Promise<void> => {
    const i = next++;
    const value = values[i];
    if (value === undefined) return;
    results[i] = await fn(value);
    return worker();
  };
  await Promise.all(Array.from({ length: Math.min(limit, values.length) }, worker));
  return results;
}

function required<T extends HTMLElement = HTMLElement>(selector: string): T {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`missing ${selector}`);
  return node;
}
