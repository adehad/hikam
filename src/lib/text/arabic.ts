/** Harakat, Qur'anic annotation marks and the superscript alif. */
const DIACRITICS = /[ً-ٰٟۖ-ۭ࣓-࣡]/g;
const TATWEEL = /ـ/g;

const LETTER_FOLDS: Readonly<Record<string, string>> = {
  أ: "ا", // أ
  إ: "ا", // إ
  آ: "ا", // آ
  ٱ: "ا", // ٱ
  ؤ: "و", // ؤ
  ئ: "ي", // ئ
  ى: "ي", // ى
  ة: "ه", // ة
  ک: "ك", // ک
  ی: "ي", // ی
};
const LETTER_FOLD_PATTERN = new RegExp(`[${Object.keys(LETTER_FOLDS).join("")}]`, "g");

/**
 * Fold Arabic for diacritic-insensitive matching: drops harakat and tatweel, and
 * merges letters that readers type interchangeably (hamza seats, alif maqsura and
 * ya, ta marbuta and ha).
 */
export function normalizeArabic(text: string): string {
  return text
    .normalize("NFC")
    .replace(DIACRITICS, "")
    .replace(TATWEEL, "")
    .replace(LETTER_FOLD_PATTERN, (ch) => LETTER_FOLDS[ch] ?? ch);
}

const LETTER = "[\u0621-\u064A\u0671-\u06D3]";
const MARK = "[\u064B-\u0652\u0670]";

/**
 * The name of God (with an optional bi-, wa- or fa- prefix, or as li-llāh) carrying
 * marks on its doubled lām, such as the shadda and superscript alif of اللّٰه. The
 * text writes it plain (الله), keeping only the case vowel on the hā. Requiring
 * the hā to end the word keeps out words like كُلِّهِ and اللَّهْو.
 */
export const MARKED_NAME_OF_GOD = new RegExp(
  `(?<!${LETTER}${MARK}*)(?:[وفب]${MARK}*)?(?:[اٱ]${MARK}*ل|ل${MARK}*)ل${MARK}+ه(?=${MARK}*(?:م${MARK}*)?(?!${LETTER}|${MARK}))`,
  "gu",
);

export function arabicIndicDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)));
}

/** Sentence stops: the Latin full stop the transcription uses, and the Arabic full stop. */
const STOP = /[.۔]/g;

/**
 * Cut the text around each sentence stop so a renderer can draw the stop as a
 * fāṣila. The pieces join back to the text unchanged.
 */
export function splitAtStops(text: string): Array<{ text: string; stop: boolean }> {
  const pieces: Array<{ text: string; stop: boolean }> = [];
  let from = 0;
  for (const match of text.matchAll(STOP)) {
    if (match.index > from) pieces.push({ text: text.slice(from, match.index), stop: false });
    pieces.push({ text: match[0], stop: true });
    from = match.index + 1;
  }
  if (from < text.length) pieces.push({ text: text.slice(from), stop: false });
  return pieces;
}
