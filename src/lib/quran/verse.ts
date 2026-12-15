import type { QuranVerseAttrs } from "../../schema/commentary-doc.ts";
import { arabicIndicDigits } from "../text/arabic.ts";
import { surahName } from "./surahs.ts";

const OPEN = "﴿";
const CLOSE = "﴾";

export function verseCitation(q: Pick<QuranVerseAttrs, "surah" | "ayahStart" | "ayahEnd">): {
  label: string;
  href: string;
} {
  const range = q.ayahEnd === q.ayahStart ? `${q.ayahStart}` : `${q.ayahStart}-${q.ayahEnd}`;
  return {
    label: `${surahName(q.surah)} ${q.surah}:${range}`,
    href: `https://quran.com/${q.surah}/${range}`,
  };
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const CITE_ICON =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>';

/**
 * A passage in the Qur'an font. Each verse ends with its number in
 * Arabic-Indic digits, which UthmanicHafs draws as the verse-end ornament, so
 * U+06DD is never written. The last word, the number and any closing bracket
 * share a nowrap span so the ornament never starts a line.
 */
export function renderQuranVerse(q: QuranVerseAttrs): string {
  const last = q.verses.length - 1;
  const verses = q.verses.map((text, i) => {
    const [, before = "", tail = ""] = /^(?:(.*)\s)?(\S+)$/su.exec(text.trim()) ?? [];
    const ayah = q.ayahStart + i;
    const end = `<span class="ayah-end" aria-label="verse ${ayah}">${arabicIndicDigits(ayah)}</span>`;
    const head = before === "" ? "" : `${escapeHtml(before)} `;
    return `${head}<span class="nw">${escapeHtml(tail)} ${end}${i === last ? CLOSE : ""}</span>`;
  });
  const cite = verseCitation(q);
  const translation =
    q.translation === null ? "" : `<span class="ayah-tr">“${escapeHtml(q.translation)}”</span>`;
  return (
    `<figure class="ayah">` +
    `<p class="ayah-text" lang="ar" dir="rtl">${OPEN}${verses.join(" ")}</p>` +
    `<figcaption lang="en" dir="ltr">${translation}` +
    `<a class="ayah-cite" href="${escapeHtml(cite.href)}" rel="noopener noreferrer">${CITE_ICON}${escapeHtml(cite.label)}</a>` +
    `</figcaption></figure>`
  );
}
