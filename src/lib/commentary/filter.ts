import type { Language } from "../../schema/anchor.ts";
import type { CommentaryWork } from "../../schema/commentary-work.ts";
import { foldForSearch } from "../search/fold.ts";

export type LanguageFilter = Language | "all";

export function isLanguageFilter(value: unknown): value is LanguageFilter {
  return value === "all" || value === "ar" || value === "en";
}

/** What a reader might type to find a work: names and titles in both scripts, folded once. */
export function workSearchText(work: CommentaryWork): string {
  const { name, shortName, nameArabic } = work.commentator;
  return foldForSearch([name, shortName, nameArabic, work.title, work.titleArabic].join(" "));
}

/** The folded words of a query. */
export function queryTerms(query: string): string[] {
  return foldForSearch(query)
    .split(/\s+/)
    .filter((term) => term !== "");
}

/**
 * Whether every word of the query occurs in already folded text, ignoring
 * accents, ʿayn and hamza signs and Arabic vowelling. A query with no words
 * left to look for, such as a lone ʿayn sign, matches nothing.
 */
export function matchesQuery(foldedText: string, query: string): boolean {
  const terms = queryTerms(query);
  return terms.length > 0 && terms.every((term) => foldedText.includes(term));
}

const SNIPPET_WORDS = 12;

/**
 * The words around the query's matches, with ellipses where the text is cut:
 * the stretch that holds the most of the query's words, then the most matches.
 */
export function snippet(text: string, query: string): string {
  const words = text.split(/\s+/).filter((w) => w !== "");
  const terms = queryTerms(query);
  const hits = words.flatMap((word, at) => {
    const found = terms.filter((term) => foldForSearch(word).includes(term));
    return found.length > 0 ? [{ at, found }] : [];
  });
  let first = 0;
  let last = 0;
  let bestTerms = 0;
  let bestHits = 0;
  for (const start of hits) {
    const inWindow = hits.filter((h) => h.at >= start.at && h.at < start.at + SNIPPET_WORDS);
    const covered = new Set(inWindow.flatMap((h) => h.found)).size;
    if (covered > bestTerms || (covered === bestTerms && inWindow.length > bestHits)) {
      bestTerms = covered;
      bestHits = inWindow.length;
      first = start.at;
      last = inWindow.at(-1)?.at ?? start.at;
    }
  }
  const spare = SNIPPET_WORDS - (last - first + 1);
  const to = Math.min(words.length, Math.max(0, first - Math.ceil(spare / 2)) + SNIPPET_WORDS);
  const from = Math.max(0, to - SNIPPET_WORDS);
  return `${from > 0 ? "… " : ""}${words.slice(from, to).join(" ")}${to < words.length ? " …" : ""}`;
}
