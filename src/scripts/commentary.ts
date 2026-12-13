import {
  isLanguageFilter,
  matchesQuery,
  queryTerms,
  snippet,
  type LanguageFilter,
} from "../lib/commentary/filter.ts";
import { renderDoc } from "../lib/commentary/render.ts";
import { HAWASHI } from "../lib/commentary/works.ts";
import { foldForSearch } from "../lib/search/fold.ts";
import { findHits } from "../lib/search/hits.ts";
import {
  COMMENTARY_PANEL_KEY,
  readCommentaryPanel,
  readStored,
  writeStored,
  type CommentaryLayout,
  type CommentaryPanelState,
} from "../lib/ui-state.ts";
import type { Anchor, Language } from "../schema/anchor.ts";
import type { CommentarySegment } from "../schema/commentary.ts";
import { el, type AphorismPage } from "./annotations/page.ts";

const isOff = () => document.documentElement.dataset["commentary"] === "off";

function setLanguage(node: HTMLElement, lang: string): void {
  node.lang = lang;
  node.dir = lang === "ar" ? "rtl" : "ltr";
}

/** The words a note comments on, Arabic first. */
function lemma(anchors: readonly Anchor[]): HTMLElement {
  const block = el("blockquote", "c-lemma");
  for (const anchor of anchors.toSorted((a) => (a.lang === "ar" ? -1 : 1))) {
    const line = el("span", "", anchor.quote.exact);
    setLanguage(line, anchor.lang);
    block.append(line);
  }
  return block;
}

function segmentView(
  segment: CommentarySegment,
  actions: HTMLElement[],
  lang: Language,
): HTMLElement {
  const block = el("div", `segment segment-${segment.kind}`);
  block.id = `segment-${segment.id}`;
  if (segment.kind === "note") block.append(lemma(segment.anchors));
  const body = el("div", "commentary");
  body.innerHTML = renderDoc(segment.body, lang);
  block.append(body);
  if (actions.length > 0) block.append(actionRow(actions));
  return block;
}

function actionRow(actions: HTMLElement[]): HTMLElement {
  const row = el("div", "segment-actions");
  row.dir = "ltr";
  row.append(...actions);
  return row;
}

/** The menu button's slots, filled from the chosen option's parts. */
const slotSource: Record<string, string> = {
  name: "work-name",
  nameArabic: "work-name-ar",
  language: "lang-tag",
  languageName: "visually-hidden",
};

const HIT = "commentary-hit";

/** Wrap each match of the folded terms in a mark, text node by text node; returns how many. */
function markHits(root: HTMLElement, terms: readonly string[]): number {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node instanceof Text) texts.push(node);
  }
  let count = 0;
  for (const text of texts) {
    const spans = findHits(text.data, terms);
    if (spans.length === 0) continue;
    const pieces: Node[] = [];
    let at = 0;
    for (const [from, to] of spans) {
      if (from > at) pieces.push(document.createTextNode(text.data.slice(at, from)));
      pieces.push(el("mark", HIT, text.data.slice(from, to)));
      at = to;
    }
    if (at < text.data.length) pieces.push(document.createTextNode(text.data.slice(at)));
    text.replaceWith(...pieces);
    count += spans.length;
  }
  return count;
}

function clearHits(root: HTMLElement): void {
  for (const mark of root.querySelectorAll(`mark.${HIT}`)) {
    const parent = mark.parentNode;
    mark.replaceWith(...mark.childNodes);
    parent?.normalize();
  }
}

/** Whether a segment holds every word of the query, as the passage search lists it. */
const holdsQuery = (segment: CommentarySegment, q: string): boolean =>
  matchesQuery(foldForSearch(segment.bodyText), q);

/** The matches in a segment's body, counted on its own rendering so either layout counts alike. */
function countHits(segment: CommentarySegment, terms: readonly string[]): number {
  const body = document.createElement("div");
  body.innerHTML = renderDoc(segment.body);
  return markHits(body, terms);
}

/** A passage found by the text search, as an option of the menu. */
function passageOption(segment: CommentarySegment, work: HTMLElement, q: string): HTMLElement {
  const option = el("li", "passage-option");
  option.id = `passage-${segment.id}`;
  option.setAttribute("role", "option");
  option.setAttribute("aria-selected", "false");
  option.dataset["segment"] = segment.id;
  option.dataset["workId"] = segment.workId;
  const text = el("span", "passage", snippet(segment.bodyText, q));
  setLanguage(text, work.dataset["language"] ?? "en");
  markHits(text, queryTerms(q));
  option.append(
    text,
    el("span", "passage-work", work.querySelector(".work-name")?.textContent ?? ""),
  );
  return option;
}

/** Whether the reading view shows this work's text, which it hides when given in the other language. */
function inView(option: HTMLElement): boolean {
  const view = document.documentElement.dataset["view"];
  return (view !== "ar" && view !== "en") || option.dataset["language"] === view;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * The commentary panel under an aphorism: a menu of the works on it, searched
 * and filtered, and the chosen work in one of two layouts. Attached marks the
 * work's notes on the aphorism's words, through the page's margin, and lists
 * its prose here; full gives every segment in order.
 *
 * The menu's search finds works first, and the passages of this aphorism's
 * commentaries when no work matches or once asked; either falls back to the
 * other when it finds nothing. Choosing a passage keeps its words marked in
 * whichever work is shown, under a chip in the bar, until cleared.
 */
export function initCommentaryPanel(page: AphorismPage): void {
  const panel = document.getElementById("commentary");
  const toggle = document.querySelector<HTMLButtonElement>("[data-commentary-toggle]");
  if (!panel || !toggle) return;
  const status = required(panel, "[data-commentary-status]");
  const query = required<HTMLInputElement>(panel, "#commentary-query");
  const menu = required(panel, "#work-menu");
  const menuButton = required<HTMLButtonElement>(panel, "[data-work-button]");
  const passageGroup = required(panel, "[data-passages]");
  const textSearchGroup = required(panel, "[data-text-search]");
  const textSearchOption = required(panel, "[data-text-search-option]");
  const filterForm = required<HTMLFormElement>(panel, "[data-commentary-filter]");
  const layoutGroup = required(panel, "[data-commentary-layout]");
  const chip = required(panel, "[data-search-chip]");
  const searchAgain = required<HTMLButtonElement>(chip, "[data-search-again]");
  const clearButton = required<HTMLButtonElement>(chip, "[data-search-clear]");
  const searchStatus = required(panel, "[data-search-status]");
  const works = [...panel.querySelectorAll<HTMLLIElement>("[data-work-list] > [role=option]")];
  const article = (id: string) =>
    panel.querySelector<HTMLElement>(`[data-work="${CSS.escape(id)}"]`);

  const state: CommentaryPanelState = readCommentaryPanel(readStored(COMMENTARY_PANEL_KEY));
  let loaded = false;
  let language: LanguageFilter = "all";
  /** The menu lists passages rather than works, as long as some passage matches. */
  let textSearch = false;
  /** The words marked in the shown work, or "" for none. */
  let term = "";
  /** The chip reopened the menu, so its search goes back in the box, selected. */
  let restoring = false;
  const save = () => writeStored(COMMENTARY_PANEL_KEY, JSON.stringify(state));
  const inLanguage = (option: HTMLElement) =>
    language === "all" || option.dataset["language"] === language;

  /** The remembered work, or the first one in the filter's language. */
  const selected = (): HTMLLIElement | undefined => {
    const shown = works.filter(inLanguage);
    return shown.find((option) => option.dataset["workId"] === state.work) ?? shown[0];
  };

  const showWorkNote = (workId: string, text: string | null, kind = "empty"): void => {
    const note = article(workId)?.querySelector<HTMLElement>("[data-work-note]");
    if (!note) return;
    note.hidden = text === null;
    note.textContent = text;
    note.dataset["kind"] = kind;
  };

  const showChosen = (option: HTMLLIElement | undefined): void => {
    for (const work of works) work.setAttribute("aria-selected", String(work === option));
    for (const slot of menuButton.querySelectorAll<HTMLElement>("[data-current]")) {
      const from = option?.querySelector(`.${slotSource[slot.dataset["current"] ?? ""]}`);
      slot.textContent = from?.textContent ?? "";
    }
  };

  const announce = (text: string): void => {
    if (searchStatus.textContent !== text) searchStatus.textContent = text;
  };

  /** The segments of a work that the search marks: those holding every word of it. */
  const searched = (workId: string | undefined): CommentarySegment[] =>
    term === "" || !workId ? [] : page.segments(workId).filter((s) => holdsQuery(s, term));

  const showChip = (option: HTMLLIElement | undefined): void => {
    chip.hidden = term === "";
    if (term === "") return;
    const terms = queryTerms(term);
    const count = searched(option?.dataset["workId"]).reduce(
      (sum, segment) => sum + countHits(segment, terms),
      0,
    );
    required(chip, "[data-search-count]").textContent = String(count);
    required(chip, "[data-search-count-label]").textContent = count === 1 ? " match" : " matches";
    const workName = option?.querySelector(".work-name")?.textContent ?? "";
    announce(`${plural(count, "match", "matches")} for ${term} in ${workName}`);
  };

  const setTerm = (value: string): void => {
    term = value;
    required(chip, "[data-search-term]").textContent = value;
    clearButton.setAttribute("aria-label", `Clear the search for ${value}`);
  };

  // An open note of the shown work takes the marks in the margin as the panel's body does.
  page.onNoteView = (body, note) => {
    if (page.noteWork !== HAWASHI && holdsQuery(note.commentary, term)) {
      markHits(body, queryTerms(term));
    }
  };

  const render = (): void => {
    const option = selected();
    showChosen(option);
    showChip(option);
    const workId = panel.hidden ? null : (option?.dataset["workId"] ?? null);
    page.showNotesOf(workId !== null && state.layout === "attached" ? workId : HAWASHI);
    for (const work of panel.querySelectorAll<HTMLElement>("[data-work]")) {
      work.hidden = work.dataset["work"] !== workId;
      if (work.hidden) work.querySelector("[data-work-body]")?.replaceChildren();
    }
    if (workId === null || !loaded) return;
    const body = article(workId)?.querySelector<HTMLElement>("[data-work-body]");
    if (!body) return;
    const segments = page.segments(workId);
    // Notes stay in the attached layout too, hidden on screen, so the page prints in full prose.
    panel.dataset["layout"] = state.layout;
    const lang = body.lang === "ar" ? "ar" : "en";
    body.replaceChildren(...segments.map((s) => segmentView(s, page.segmentActions(s), lang)));
    const notes = segments.length - segments.filter((s) => s.kind === "prose").length;
    if (segments.length === 0) {
      showWorkNote(
        workId,
        article(workId)?.dataset["covered"] === "false"
          ? "Not yet prepared for this aphorism."
          : "This commentary has nothing on this aphorism yet.",
      );
    } else if (state.layout === "attached" && notes > 0) {
      showWorkNote(
        workId,
        notes === 1
          ? "One note is marked on the words of the aphorism."
          : `${notes} notes are marked on the words of the aphorism.`,
        "hint",
      );
    } else showWorkNote(workId, null);
    const actions = page.workActions(workId);
    if (actions.length > 0) body.append(actionRow(actions));
    const terms = queryTerms(term);
    for (const segment of searched(workId)) {
      const text = body.querySelector<HTMLElement>(
        `#segment-${CSS.escape(segment.id)} > .commentary`,
      );
      if (text) markHits(text, terms);
    }
  };

  // The menu: the search keeps focus while the arrow keys move through the options.
  const options = () =>
    [...menu.querySelectorAll<HTMLElement>("[role=option]")].filter((o) => !o.closest("[hidden]"));
  let active: HTMLElement | null = null;
  const setActive = (option: HTMLElement | null): void => {
    active?.classList.remove("active");
    active = option;
    if (option) {
      option.classList.add("active");
      option.scrollIntoView({ block: "nearest" });
      query.setAttribute("aria-activedescendant", option.id);
    } else query.removeAttribute("aria-activedescendant");
  };

  const filterMenu = (): void => {
    const q = query.value.trim();
    const value = new FormData(filterForm).get("language");
    language = isLanguageFilter(value) ? value : "all";
    // A search lists the works it matches whatever the filter, tagging those it hides.
    for (const option of works) {
      const filtered = !inLanguage(option);
      option.hidden = q === "" ? filtered : !matchesQuery(option.dataset["search"] ?? "", q);
      required(option, "[data-filtered-tag]").hidden = !filtered || option.hidden;
    }
    const matchedWorks = works.some((option) => !option.hidden);
    const passages: Array<{ segment: CommentarySegment; option: HTMLLIElement }> = [];
    for (const option of q === "" ? [] : works.filter((o) => inLanguage(o) && inView(o))) {
      for (const segment of page.segments(option.dataset["workId"] ?? "")) {
        if (holdsQuery(segment, q)) passages.push({ segment, option });
      }
    }
    if (q === "") textSearch = false;
    const searching = q !== "" && (!matchedWorks || (textSearch && passages.length > 0));
    if (searching) for (const option of works) option.hidden = true;
    textSearchGroup.hidden = searching || passages.length === 0;
    required(textSearchOption, "[data-text-search-term]").textContent = q;
    passageGroup.replaceChildren(
      ...(searching ? passages : []).map(({ segment, option }) =>
        passageOption(segment, option, q),
      ),
    );
    passageGroup.hidden = !searching || passages.length === 0;
    const shown = options().length;
    status.classList.toggle("visually-hidden", shown > 0);
    if (shown > 0) {
      status.textContent = searching
        ? `${plural(passages.length, "passage", "passages")} on this aphorism`
        : "";
    } else if (q !== "") status.textContent = "Nothing in the commentaries matches.";
    else status.textContent = "No commentary matches.";
    query.setAttribute("aria-expanded", String(shown > 0));
    setActive(options()[0] ?? null);
  };

  const choose = (option: HTMLElement): void => {
    if (option === textSearchOption) {
      textSearch = true;
      filterMenu();
      query.focus();
      return;
    }
    const workId = option.dataset["workId"];
    if (!workId) return;
    menu.hidePopover();
    menuButton.focus();
    const segmentId = option.dataset["segment"];
    if (segmentId) {
      setTerm(query.value.trim());
      showSegment(workId, segmentId, true);
      return;
    }
    if (!inLanguage(option)) {
      const all = filterForm.querySelector<HTMLInputElement>('input[name="language"][value="all"]');
      if (all) all.checked = true;
      filterMenu();
    }
    state.work = workId;
    save();
    render();
  };

  const setLayout = (layout: CommentaryLayout): void => {
    state.layout = layout;
    const radio = layoutGroup.querySelector<HTMLInputElement>(`input[value="${layout}"]`);
    if (radio) radio.checked = true;
  };

  const setOpen = (open: boolean, remember = true): void => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (remember) {
      state.open = open;
      save();
    }
    render();
  };

  /**
   * Open a work at one of its segments, in the layout as it is: a note in the
   * attached layout opens in the margin, anything else is scrolled to.
   */
  const showSegment = (workId: string, id: string, focus = false): void => {
    const segment = page.segments(workId).find((s) => s.id === id);
    if (!segment) return;
    state.work = workId;
    setOpen(true);
    if (segment.kind === "note" && state.layout === "attached") {
      page.openNote(id, { focus });
      return;
    }
    const target = document.getElementById(`segment-${id}`);
    if (!target) return;
    target.scrollIntoView({ block: "center" });
    target.classList.add("segment-found");
    if (focus) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  };

  const openFromHash = (): void => {
    const id = /^#segment-([a-z0-9-]+)$/.exec(location.hash)?.[1];
    if (!id || isOff()) return;
    const work = page.works.find((w) => w.segments.some((s) => s.id === id));
    if (work && work.workId !== HAWASHI) showSegment(work.workId, id);
  };

  page.renderWorks = render;
  page.onWorks = () => {
    loaded = true;
    filterMenu();
    render();
    openFromHash();
  };

  setLayout(state.layout);
  if (state.open && !isOff()) setOpen(true, false);

  toggle.addEventListener("click", () => setOpen(panel.hidden === true));
  required(panel, "[data-commentary-close]").addEventListener("click", () => {
    setOpen(false);
    toggle.focus();
  });
  // Turning commentary off in the reading settings also takes its notes off the text.
  new MutationObserver(() => {
    if (isOff() && !panel.hidden) setOpen(false, false);
  }).observe(document.documentElement, { attributeFilter: ["data-commentary"] });

  menu.addEventListener("beforetoggle", (event) => {
    if ((event as ToggleEvent).newState !== "open") return;
    if (restoring) {
      query.value = term;
      query.select();
      restoring = false;
    }
    textSearch = false;
    filterMenu();
    const chosen = works.find((o) => o.getAttribute("aria-selected") === "true");
    setActive(chosen && !chosen.hidden ? chosen : (options()[0] ?? null));
  });
  searchAgain.addEventListener("click", () => {
    restoring = true;
  });
  menuButton.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    menu.showPopover();
  });
  query.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    const list = options();
    const at = active ? list.indexOf(active) : -1;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step !== undefined && list.length > 0) {
      event.preventDefault();
      setActive(list[(at + step + list.length) % list.length] ?? null);
    } else if (event.key === "Enter" && active) {
      event.preventDefault();
      choose(active);
    }
  });
  menu.addEventListener("click", (event) => {
    const option =
      event.target instanceof Element ? event.target.closest<HTMLElement>("[role=option]") : null;
    if (option) choose(option);
  });
  menu.addEventListener("mousemove", (event) => {
    const option =
      event.target instanceof Element ? event.target.closest<HTMLElement>("[role=option]") : null;
    if (option && option !== active) setActive(option);
  });

  layoutGroup.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    setLayout(input.value === "full" ? "full" : "attached");
    save();
    render();
  });
  query.addEventListener("input", filterMenu);
  filterForm.addEventListener("change", () => {
    filterMenu();
    render();
  });
  clearButton.addEventListener("click", () => {
    setTerm("");
    chip.hidden = true;
    query.value = "";
    for (const root of [panel, page.panel]) clearHits(root);
    for (const found of panel.querySelectorAll(".segment-found")) {
      found.classList.remove("segment-found");
    }
    filterMenu();
    announce("");
    menuButton.focus();
  });
  for (const form of panel.querySelectorAll("form")) {
    form.addEventListener("submit", (event) => event.preventDefault());
  }
  window.addEventListener("hashchange", openFromHash);
}

function required<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
}
