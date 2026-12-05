/**
 * A translation with its own line breaks is set in sense lines, one clause to
 * a line, ragged rather than centred.
 */
export function isSenseLined(text: string): boolean {
  return text.includes("\n");
}
