export type ProsePart = { text: string; italic: boolean };

/** Split prose in which `*words*` mark a cited title into runs to render. */
export function proseParts(text: string): ProsePart[] {
  return text
    .split(/\*([^*]+)\*/)
    .map((part, i) => ({ text: part, italic: i % 2 === 1 }))
    .filter((part) => part.text !== "");
}
