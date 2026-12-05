import { normalizeArabic } from "../text/arabic.ts";
import type { Anchor, Language } from "../../schema/anchor.ts";

const CONTEXT_LENGTH = 32;

/** Fold for the fuzzy pass: diacritics, and any whitespace (a line break) as a space. */
function fold(text: string): string {
  return normalizeArabic(text).replace(/\s/g, " ");
}

export function createAnchor(text: string, lang: Language, start: number, end: number): Anchor {
  if (start < 0 || end > text.length || end <= start) {
    throw new RangeError(`invalid range ${start}..${end} for text of length ${text.length}`);
  }
  return {
    lang,
    quote: {
      exact: text.slice(start, end),
      prefix: text.slice(Math.max(0, start - CONTEXT_LENGTH), start),
      suffix: text.slice(end, end + CONTEXT_LENGTH),
    },
    position: { start, end },
  };
}

export type ResolvedAnchor = {
  start: number;
  end: number;
  /**
   * `position`: the stored offsets still hold the quote.
   * `quote`: the quote was found elsewhere in the text.
   * `fuzzy`: found only after folding diacritics and whitespace, so the
   * vowelling or the line breaks changed.
   */
  method: "position" | "quote" | "fuzzy";
};

/**
 * Locate an anchor in the current text, or return null when its quote no longer
 * occurs (the commentary is then orphaned and needs re-anchoring by hand).
 */
export function resolveAnchor(text: string, anchor: Anchor): ResolvedAnchor | null {
  const { exact, prefix, suffix } = anchor.quote;
  const { start, end } = anchor.position;

  if (text.slice(start, end) === exact) {
    return { start, end, method: "position" };
  }

  const exactHit = bestOccurrence(text, exact, prefix, suffix, start);
  if (exactHit !== null) {
    return { start: exactHit, end: exactHit + exact.length, method: "quote" };
  }

  const folded = foldWithOffsets(text);
  const foldedExact = fold(exact);
  if (foldedExact.length === 0) return null;
  const foldedHit = bestOccurrence(
    folded.text,
    foldedExact,
    fold(prefix),
    fold(suffix),
    folded.toFolded(start),
  );
  if (foldedHit === null) return null;
  return {
    start: folded.toOriginalStart(foldedHit),
    end: folded.toOriginalEnd(foldedHit + foldedExact.length),
    method: "fuzzy",
  };
}

/**
 * Pick the occurrence of `needle` whose surroundings best match the stored
 * prefix and suffix, breaking ties by closeness to the old start.
 */
function bestOccurrence(
  haystack: string,
  needle: string,
  prefix: string,
  suffix: string,
  hint: number,
): number | null {
  let best: { at: number; score: number; distance: number } | null = null;
  for (let at = haystack.indexOf(needle); at !== -1; at = haystack.indexOf(needle, at + 1)) {
    const score =
      commonSuffixLength(haystack.slice(0, at), prefix) +
      commonPrefixLength(haystack.slice(at + needle.length), suffix);
    const distance = Math.abs(at - hint);
    if (best === null || score > best.score || (score === best.score && distance < best.distance)) {
      best = { at, score, distance };
    }
  }
  return best?.at ?? null;
}

function commonPrefixLength(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

function commonSuffixLength(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[a.length - 1 - i] === b[b.length - 1 - i]) i++;
  return i;
}

/**
 * Fold each UTF-16 unit on its own so offsets map back to the original text.
 * Base texts are stored NFC and every Arabic fold is per-character, so folding
 * unit by unit gives the same result as folding the whole string.
 */
function foldWithOffsets(text: string): {
  text: string;
  toFolded: (original: number) => number;
  toOriginalStart: (folded: number) => number;
  toOriginalEnd: (folded: number) => number;
} {
  let out = "";
  const origin: number[] = [];
  const foldedBefore: number[] = [];
  for (let i = 0; i < text.length; i++) {
    foldedBefore.push(out.length);
    const piece = fold(text.charAt(i));
    for (let k = 0; k < piece.length; k++) origin.push(i);
    out += piece;
  }
  foldedBefore.push(out.length);
  return {
    text: out,
    toFolded: (original) => foldedBefore[Math.min(original, text.length)] ?? out.length,
    toOriginalStart: (folded) => origin[folded] ?? text.length,
    toOriginalEnd: (folded) => {
      if (folded === 0) return 0;
      let end = (origin[folded - 1] ?? text.length - 1) + 1;
      // Keep the marks that sit on the last matched letter.
      while (end < text.length && normalizeArabic(text.charAt(end)) === "") end++;
      return end;
    },
  };
}
