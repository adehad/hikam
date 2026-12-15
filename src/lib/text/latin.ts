const COMBINING_MARKS = /[̀-ͯ]/g;

/** ʿayn and hamza signs, and the quote characters typed in their place. */
const AYN_HAMZA_SIGNS = /[ʻʼʾʿ‘’'`]/g;

const REPEATED_VOWEL = /([aeiou])\1+/g;

/**
 * Fold transliterated Latin so that plain typing matches academic spelling:
 * "maʿrifa", "ma'rifa", "marifa" and "maarifa" all fold to "marifa".
 *
 * Doubled vowels collapse because a long vowel is often typed twice ("aa" for ā).
 */
export function foldLatin(text: string): string {
  return text
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .replace(AYN_HAMZA_SIGNS, "")
    .toLowerCase()
    .replace(REPEATED_VOWEL, "$1");
}
