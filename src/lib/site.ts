/** The book's title and author, wherever the site names itself: header, titles, cards, manifest, PDF. */
export const SITE = {
  title: "Al-Ḥikam al-ʿAṭāʾiyya",
  titleArabic: "الحِكَم العَطائِيّة",
  subtitle: "The Book of Wisdom",
  author: "Ibn ʿAṭāʾ Allāh al-Iskandarī",
  authorDates: "d. 709/1309",
} as const;

/** "Aphorism 7 · Al-Ḥikam al-ʿAṭāʾiyya"; the home page is titled with the book alone. */
export function pageTitle(title?: string): string {
  return title === undefined ? SITE.title : `${title} · ${SITE.title}`;
}
