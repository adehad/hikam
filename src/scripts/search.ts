import type { Document } from "flexsearch";
import {
  importSearchIndex,
  searchIds,
  type SearchDoc,
  type SerialisedIndex,
} from "../lib/search/search-index.ts";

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

/** Filters the sidebar list to the aphorisms matching the query, in either language. */
export function initSearch(): void {
  const form = document.querySelector<HTMLFormElement>("[data-search]");
  const input = form?.querySelector<HTMLInputElement>("input");
  const status = document.getElementById("search-status");
  const items = [...document.querySelectorAll<HTMLLIElement>("[data-toc] > li")];
  if (!form || !input || !status) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    items
      .find((item) => !item.hidden)
      ?.querySelector("a")
      ?.click();
  });
  input.addEventListener("focus", () => void loadIndex(), { once: true });

  let latest = 0;
  input.addEventListener("input", async () => {
    const query = input.value.trim();
    const ticket = ++latest;
    if (query === "") {
      for (const item of items) item.hidden = false;
      status.textContent = "";
      return;
    }
    try {
      const index = await loadIndex();
      if (ticket !== latest) return;
      const matches = new Set(searchIds(index, query, items.length));
      for (const item of items) item.hidden = !matches.has(Number(item.dataset.number));
      status.textContent = matches.size === 1 ? "1 aphorism" : `${matches.size} aphorisms`;
    } catch {
      status.textContent = "Search is unavailable right now.";
    }
  });
}
