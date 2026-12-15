import type { Document } from "flexsearch";
import {
  importNotesIndex,
  importSearchIndex,
  noteSnippet,
  searchIds,
  searchNoteIds,
  type NoteDoc,
  type SearchDoc,
  type SerialisedIndex,
} from "../lib/search/search-index.ts";
import { readStored, SEARCH_NOTES_KEY, writeStored } from "../lib/ui-state.ts";

let indexPromise: Promise<Document<SearchDoc>> | undefined;

function loadIndex(): Promise<Document<SearchDoc>> {
  indexPromise ??= fetch("/search-index.json")
    .then((response) => {
      if (!response.ok) throw new Error(`search index: HTTP ${response.status}`);
      return response.json() as Promise<SerialisedIndex>;
    })
    .then(importSearchIndex);
  return indexPromise;
}

type NotesData = { index: Document<NoteDoc>; notes: Record<string, string> };
let notesPromise: Promise<NotesData> | undefined;

function loadNotes(): Promise<NotesData> {
  notesPromise ??= fetch("/search-notes.json")
    .then((response) => {
      if (!response.ok) throw new Error(`search notes: HTTP ${response.status}`);
      return response.json() as Promise<{ index: SerialisedIndex; notes: Record<string, string> }>;
    })
    .then((data) => ({ index: importNotesIndex(data.index), notes: data.notes }))
    .catch((error: unknown) => {
      notesPromise = undefined;
      throw error;
    });
  return notesPromise;
}

function clearSnippets(): void {
  for (const snippet of document.querySelectorAll(".toc-note")) snippet.remove();
}

/** Filters the sidebar list to the aphorisms matching the query, in either language. */
export function initSearch(): void {
  const form = document.querySelector<HTMLFormElement>("[data-search]");
  const input = form?.querySelector<HTMLInputElement>("input");
  const status = document.getElementById("search-status");
  const items = [...document.querySelectorAll<HTMLLIElement>("[data-toc] > li")];
  const notesToggle = form?.querySelector<HTMLInputElement>("[data-search-notes]");
  if (!form || !input || !status || !notesToggle) return;
  const field = input;
  const out = status;
  const toggle = notesToggle;
  toggle.checked = readStored(SEARCH_NOTES_KEY) === "1";

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    items
      .find((item) => !item.hidden)
      ?.querySelector("a")
      ?.click();
  });
  input.addEventListener("focus", () => void loadIndex(), { once: true });

  let latest = 0;
  async function run(): Promise<void> {
    const query = field.value.trim();
    const ticket = ++latest;
    clearSnippets();
    if (query === "") {
      for (const item of items) item.hidden = false;
      out.textContent = "";
      return;
    }
    try {
      const index = await loadIndex();
      const withNotes = toggle.checked ? await loadNotes() : undefined;
      if (ticket !== latest) return;
      const matches = new Set(searchIds(index, query, items.length));
      const noted = new Map<number, string>();
      if (withNotes) {
        for (const id of searchNoteIds(withNotes.index, query, items.length)) {
          matches.add(id);
          noted.set(id, noteSnippet(withNotes.notes[id] ?? "", query));
        }
      }
      for (const item of items) {
        const number = Number(item.dataset.number);
        item.hidden = !matches.has(number);
        const snippet = noted.get(number);
        if (snippet) {
          const line = document.createElement("span");
          line.className = "toc-note";
          line.textContent = `Note: ${snippet}`;
          item.querySelector("a")?.append(line);
        }
      }
      out.textContent = matches.size === 1 ? "1 aphorism" : `${matches.size} aphorisms`;
    } catch {
      out.textContent = "Search is unavailable right now.";
    }
  }
  input.addEventListener("input", () => void run());
  toggle.addEventListener("change", () => {
    writeStored(SEARCH_NOTES_KEY, toggle.checked ? "1" : null);
    void run();
  });
}
