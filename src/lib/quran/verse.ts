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

/** A rub al-ḥizb rosette; its colours come from custom properties on `.ayah-cite`. */
const HIZB_ICON =
  '<svg class="hizb" viewBox="0 0 22 22" aria-hidden="true">' +
  '<g class="hizb-star"><rect x="5.2" y="5.2" width="11.6" height="11.6"/>' +
  '<rect x="5.2" y="5.2" width="11.6" height="11.6" transform="rotate(45 11 11)"/></g>' +
  '<circle class="hizb-eye" cx="11" cy="11" r="3.6"/>' +
  '<circle class="hizb-pupil" cx="11" cy="11" r="1.5"/>' +
  '<g class="hizb-dots"><circle cx="20.6" cy="11" r="0.9"/><circle cx="17.79" cy="17.79" r="0.9"/><circle cx="11" cy="20.6" r="0.9"/><circle cx="4.21" cy="17.79" r="0.9"/><circle cx="1.4" cy="11" r="0.9"/><circle cx="4.21" cy="4.21" r="0.9"/><circle cx="11" cy="1.4" r="0.9"/><circle cx="17.79" cy="4.21" r="0.9"/></g></svg>';

const EXTERNAL_ICON =
  '<svg class="ext" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7l4-4M4 3h3v3"/></svg>';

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
    `<a class="ayah-cite" href="${escapeHtml(cite.href)}" rel="noopener noreferrer">${HIZB_ICON}${escapeHtml(cite.label)}${EXTERNAL_ICON}</a>` +
    `</figcaption></figure>`
  );
}
