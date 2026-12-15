import { createAnchor, resolveAnchor } from "../../lib/anchors/anchor.ts";
import type { Anchor, Language } from "../../schema/anchor.ts";
import { EDITING_EVENT, TOOL_EVENT, editTool, isEditing } from "../edit-mode.ts";
import type { ComposerOptions } from "./composer.ts";
import { icon, iconButton, type IconName } from "./icons.ts";
import { isInlineEditing } from "./inline-edit.ts";
import { el, textButton, type AphorismPage } from "./page.ts";
import { offsetAtPoint, offsetsFromRange, rangeFromOffsets } from "./text-offsets.ts";
import { nudge, snapToWords, wordAt, type Edge } from "./words.ts";

/** A selection in one base text, snapped to whole words. */
export type Selected = { lang: Language; start: number; end: number };

const LANGS = ["ar", "en"] as const;
const LANG_NAME: Record<Language, string> = { ar: "Arabic", en: "English" };

/** How long a keyboard or touch selection must stay unchanged before it is taken. */
const SETTLE_MS = 250;
/** How many times a settled selection waits out a finger still on the screen. */
const HELD_WAITS = 6;

const active = () => isEditing() && editTool() === "annotate";

/** The selection inside one base text, snapped to whole words. */
export function selectionIn(page: AphorismPage): Selected | null {
  const selection = document.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  const langs = LANGS.filter((lang) => range.intersectsNode(page.container(lang)));
  const lang = langs.length === 1 ? langs[0] : undefined;
  if (lang === undefined) return null;
  const container = page.container(lang);
  const text = page.text(lang);
  if (text === null) return null;
  const clipped = range.cloneRange();
  if (!container.contains(clipped.startContainer)) clipped.setStart(container, 0);
  if (!container.contains(clipped.endContainer)) {
    clipped.setEnd(container, container.childNodes.length);
  }
  const offsets = offsetsFromRange(container, clipped);
  const span = offsets && snapToWords(text, offsets.start, offsets.end);
  return span && { lang, ...span };
}

type SelectionListener = (selected: Selected) => void;
let pairListener: SelectionListener | null = null;

/** While set, the next selection goes to the listener (pairing a span) instead of the draft. */
export function capturePairSelection(listener: SelectionListener | null): void {
  pairListener = listener;
}

/**
 * The draft ḥāshiya of the Annotate tool. The first selection becomes the
 * draft and stays drawn after the selection clears; it holds at most one span
 * per language. A later selection, or a tap on a word while the bar is open,
 * is offered to replace a span or add to the draft. Write hands the spans to
 * the composer.
 *
 * The bar is docked at the foot of the screen, clear of the browser's own
 * selection menu and handles on touch, and of the text being selected. Closed,
 * it leaves a pill there that brings it back from anywhere on the page.
 */
export function initDraft(page: AphorismPage, write: (options: ComposerOptions) => void): void {
  const draft = new Map<Language, Anchor>();
  let pending: Selected | null = null;
  let shown = false;
  let writing = false;
  // Touch selections change through the browser's handles, which fire no
  // pointer events on the page; a press on the bar must not drop the pending selection.
  let pressing = false;

  const bar = el("section", "draft-bar");
  bar.setAttribute("aria-label", "Draft ḥāshiya");
  bar.hidden = true;
  const rows = el("div", "draft-rows");
  const prompt = el("div", "draft-prompt");
  const actions = el("div", "draft-actions");
  const status = el("p", "visually-hidden");
  status.setAttribute("role", "status");
  actions.append(
    labelled("pencil", "Write", "Write the ḥāshiya", () => startWriting(), "draft-action primary"),
    labelled("trash", "Discard", "Discard the draft", () => discard(), "draft-action"),
    iconButton("close", "Close the draft bar", () => close(), "draft-close"),
  );
  bar.append(rows, prompt, actions, status);
  // Keep the text selected while the pointer presses a button.
  bar.addEventListener("mousedown", (event) => event.preventDefault());
  bar.addEventListener("pointerdown", () => {
    pressing = true;
  });
  document.body.append(bar);

  const pill = labelled(
    "annotate",
    "Draft ḥāshiya",
    "Show the draft ḥāshiya",
    () => reopen(),
    "draft-pill master-only",
  );
  pill.hidden = true;
  document.body.append(pill);

  const anchorFor = (lang: Language, start: number, end: number): Anchor | null => {
    const text = page.text(lang);
    return text === null ? null : createAnchor(text, lang, start, end);
  };

  const rangeOf = (anchor: Anchor) =>
    rangeFromOffsets(page.container(anchor.lang), anchor.position.start, anchor.position.end);

  const set = (lang: Language, start: number, end: number) => {
    const anchor = anchorFor(lang, start, end);
    if (anchor) draft.set(lang, anchor);
  };

  function render(): void {
    const on = active();
    bar.hidden = !(on && shown && draft.size > 0 && !writing);
    pill.hidden = !(on && !shown && draft.size > 0 && !writing);
    if (!writing) {
      page.setDraft(on ? [...draft.values()].flatMap((a) => rangeOf(a) ?? []) : []);
    }
    // Rebuilding the rows drops focus; a nudge pressed from the keyboard keeps it.
    const focused =
      document.activeElement instanceof HTMLElement && bar.contains(document.activeElement)
        ? document.activeElement.dataset["nudge"]
        : undefined;
    rows.replaceChildren(...LANGS.filter((lang) => page.text(lang) !== null).map(row));
    if (focused) {
      // A nudge that can go no further hands focus to the other one at its end.
      const end = focused.split("-").slice(0, 2).join("-");
      const same = rows.querySelector<HTMLButtonElement>(`[data-nudge="${focused}"]`);
      const other = rows.querySelector<HTMLButtonElement>(`[data-nudge^="${end}-"]:enabled`);
      // A removed span leaves no nudge; focus goes on to the bar's actions.
      (same && !same.disabled ? same : (other ?? actions.querySelector("button")))?.focus();
    }
    renderPrompt();
    fitQuotes();
  }

  /** A quote too long for its two lines keeps its first and last words, the ones the nudges change. */
  function fitQuotes(): void {
    for (const quote of bar.querySelectorAll<HTMLElement>(".draft-quote")) {
      const words = quote.title.split(/\s+/);
      quote.textContent = quote.title;
      const clamped = quote.offsetHeight;
      quote.classList.add("is-measured");
      const full = quote.offsetHeight;
      quote.classList.remove("is-measured");
      if (full > clamped + 1 && words.length > 2) {
        quote.textContent = `${words[0]} … ${words.at(-1)}`;
      }
    }
  }

  function row(lang: Language): HTMLElement {
    const line = el("div", "draft-row");
    line.dataset["lang"] = lang;
    line.append(el("span", "draft-lang", LANG_NAME[lang]));
    const anchor = draft.get(lang);
    if (!anchor) {
      const how = matchMedia("(pointer: coarse)").matches
        ? "tap a word to pair it"
        : "select words to pair them";
      line.append(el("span", "draft-none", draft.size > 0 ? `none · ${how}` : "none"));
      return line;
    }
    // The span's direction puts each end's nudges on that end's side of the quote.
    const span = el("span", "draft-span");
    span.dir = lang === "ar" ? "rtl" : "ltr";
    span.append(
      nudgeButton(lang, "start", true),
      nudgeButton(lang, "start", false),
      quoteElement(lang, anchor.quote.exact),
      nudgeButton(lang, "end", false),
      nudgeButton(lang, "end", true),
    );
    line.append(span);
    return line;
  }

  function nudgeButton(lang: Language, edge: Edge, grow: boolean): HTMLButtonElement {
    const text = page.text(lang) ?? "";
    const span = draft.get(lang)?.position ?? { start: 0, end: 0 };
    const next = nudge(text, span, edge, grow);
    const stuck = next.start === span.start && next.end === span.end;
    // A pair's span that is down to one word can go altogether, from its end.
    const removes = stuck && !grow && edge === "end" && draft.size > 1;
    const what = removes
      ? `Remove the ${LANG_NAME[lang]} span`
      : grow
        ? `Add the ${LANG_NAME[lang]} word ${edge === "start" ? "before" : "after"}`
        : `Drop the ${edge === "start" ? "first" : "last"} ${LANG_NAME[lang]} word`;
    const button = iconButton(
      removes ? "close" : grow ? "plus" : "minus",
      what,
      () => {
        if (removes) draft.delete(lang);
        else set(lang, next.start, next.end);
        announce();
        render();
      },
      "draft-nudge",
    );
    button.dataset["nudge"] = `${lang}-${edge}-${grow ? "grow" : "shrink"}`;
    button.disabled = stuck && !removes;
    return button;
  }

  function renderPrompt(): void {
    prompt.replaceChildren();
    prompt.hidden = pending === null;
    // One decision at a time: the new selection is settled before the draft is written or dropped.
    actions.hidden = pending !== null;
    if (pending === null) return;
    const { lang } = pending;
    const name = LANG_NAME[lang];
    const text = page.text(lang) ?? "";
    const has = draft.has(lang);
    const label = el("span", "draft-prompt-label", `New ${name} selection`);
    prompt.append(
      label,
      quoteElement(lang, text.slice(pending.start, pending.end)),
      promptButton(
        "Replace",
        has
          ? `Replace the ${name} span with the selection`
          : "Replace the draft with the selection",
        () => replace(),
      ),
      promptButton(
        "Add",
        has ? `Add the selection to the ${name} span` : `Add the ${name} selection as the pair`,
        () => add(),
      ),
      iconButton("close", "Leave the draft as it is", () => settled(), "draft-close"),
    );
  }

  function announce(): void {
    const parts = LANGS.filter((lang) => page.text(lang) !== null).map((lang) => {
      const anchor = draft.get(lang);
      return `${LANG_NAME[lang]}: ${anchor ? anchor.quote.exact : "none"}`;
    });
    status.textContent = draft.size === 0 ? "" : `Draft ḥāshiya. ${parts.join(". ")}.`;
  }

  function show(): void {
    shown = true;
    render();
  }

  /** Show the bar from the pill, with the draft's text brought back on screen above it. */
  function reopen(): void {
    show();
    actions.querySelector("button")?.focus({ preventScroll: true });
    const range = [...draft.values()].map(rangeOf).find((r) => r !== null);
    const box = range?.getBoundingClientRect();
    if (!range || !box) return;
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const foot = bar.getBoundingClientRect().top;
    if (box.top >= top && box.bottom <= foot) return;
    window.scrollBy(0, box.top + box.height / 2 - (top + foot) / 2);
  }

  function settled(): void {
    pending = null;
    pressing = false;
    document.getSelection()?.removeAllRanges();
    announce();
    render();
  }

  function replace(): void {
    if (!pending) return;
    if (!draft.has(pending.lang)) draft.clear();
    set(pending.lang, pending.start, pending.end);
    settled();
  }

  function add(): void {
    if (!pending) return;
    const existing = draft.get(pending.lang)?.position;
    const start = Math.min(pending.start, existing?.start ?? pending.start);
    const end = Math.max(pending.end, existing?.end ?? pending.end);
    set(pending.lang, start, end);
    settled();
  }

  function discard(): void {
    draft.clear();
    shown = false;
    settled();
  }

  function close(): void {
    shown = false;
    settled();
  }

  function startWriting(): void {
    if (draft.size === 0) return;
    writing = true;
    pending = null;
    render();
    write({
      anchors: [...draft.values()],
      onDone: (published, anchors) => {
        writing = false;
        draft.clear();
        if (published) shown = false;
        else for (const anchor of anchors) draft.set(anchor.lang, anchor);
        announce();
        render();
      },
    });
  }

  /** Take the settled selection into the draft, or offer it against the draft there is. */
  function take(): void {
    const selected = selectionIn(page);
    if (!selected) return;
    if (pairListener) {
      pairListener(selected);
      return;
    }
    if (!active() || isInlineEditing() || writing) return;
    shown = true;
    if (draft.size === 0) {
      set(selected.lang, selected.start, selected.end);
      settled();
      return;
    }
    pending = selected;
    const quote = (page.text(selected.lang) ?? "").slice(selected.start, selected.end);
    status.textContent = `New ${LANG_NAME[selected.lang]} selection: ${quote}. Replace or add.`;
    render();
  }

  let mouseDown = false;
  let settle = 0;
  // A finger can stay down after a long press and drag the selection on.
  let touching = false;
  let lastPointer = "mouse";
  // A press that starts on a selection only clears it.
  let dismissing = false;
  const takeOnceLifted = (waits: number) => {
    if (touching && waits > 0) settle = window.setTimeout(takeOnceLifted, SETTLE_MS, waits - 1);
    else take();
  };
  const lifted = () => {
    touching = false;
  };
  document.addEventListener("touchstart", () => (touching = true), { passive: true });
  document.addEventListener("touchend", lifted, { passive: true });
  document.addEventListener("touchcancel", lifted, { passive: true });
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") mouseDown = true;
    lastPointer = event.pointerType;
    dismissing = !(document.getSelection()?.isCollapsed ?? true);
    if (!(event.target instanceof Node && bar.contains(event.target))) pressing = false;
  });
  document.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "mouse") return;
    mouseDown = false;
    setTimeout(take);
  });
  document.addEventListener("selectionchange", () => {
    clearTimeout(settle);
    if (pressing) return;
    if (document.getSelection()?.isCollapsed) {
      if (pending) {
        pending = null;
        render();
      }
      return;
    }
    // A mouse drag is finished on release; keyboard and touch selections once they settle.
    if (!mouseDown) settle = window.setTimeout(takeOnceLifted, SETTLE_MS, HELD_WAITS);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || bar.hidden) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(".composer-editor, .inline-editor")) return;
    close();
  });
  // A press on the drawn draft brings its bar back. With the bar open, a tap
  // on another word offers that word as a selection would, without a long press.
  for (const lang of LANGS) {
    const container = page.container(lang);
    container.addEventListener("click", (event) => {
      if (!active() || writing || draft.size === 0) return;
      if (dismissing || !document.getSelection()?.isCollapsed) return;
      const inside = (range: Range | null) =>
        [...(range?.getClientRects() ?? [])].some(
          (r) =>
            event.clientX >= r.left &&
            event.clientX <= r.right &&
            event.clientY >= r.top &&
            event.clientY <= r.bottom,
        );
      const anchor = draft.get(lang);
      if (anchor && inside(rangeOf(anchor))) {
        show();
        return;
      }
      if (!shown || lastPointer === "mouse" || isInlineEditing()) return;
      if (page.notesAt(event.clientX, event.clientY).length > 0) return;
      const text = page.text(lang);
      const offset = offsetAtPoint(container, event.clientX, event.clientY);
      const word = text === null || offset === undefined ? null : wordAt(text, offset);
      const range = word && rangeFromOffsets(container, word.start, word.end);
      if (!range || !inside(range)) return;
      document
        .getSelection()
        ?.setBaseAndExtent(
          range.startContainer,
          range.startOffset,
          range.endContainer,
          range.endOffset,
        );
      take();
    });
  }

  // The base text can change under the draft (a save with the Edit text tool);
  // its spans follow their quotes, as commentary anchors do.
  const previous = page.onRender;
  page.onRender = () => {
    previous();
    for (const [lang, anchor] of draft) {
      const text = page.text(lang);
      const hit = text === null ? null : resolveAnchor(text, anchor);
      if (hit) set(lang, hit.start, hit.end);
      else draft.delete(lang);
    }
    render();
  };
  document.addEventListener(EDITING_EVENT, render);
  document.addEventListener(TOOL_EVENT, render);
  render();
}

function quoteElement(lang: Language, text: string): HTMLElement {
  const quote = el("span", "draft-quote", text);
  quote.title = text;
  if (lang === "ar") {
    quote.lang = "ar";
    quote.dir = "rtl";
  }
  return quote;
}

function promptButton(text: string, label: string, onClick: () => void): HTMLButtonElement {
  const button = textButton(text, onClick, "draft-choice");
  button.setAttribute("aria-label", label);
  button.title = label;
  return button;
}

/** An icon button with its short name beside the icon. */
function labelled(
  name: IconName,
  text: string,
  label: string,
  onClick: () => void,
  className: string,
): HTMLButtonElement {
  const button = iconButton(name, label, onClick, className);
  button.innerHTML = `${icon(name)}<span>${text}</span>`;
  return button;
}
