/**
 * Named highlight layers over the base text. Overlapping spans are fine: each
 * layer paints its own ranges. Browsers without the Custom Highlight API keep
 * the note markers, which still open every note.
 */
export const LAYERS = [
  "note-ar",
  "note-en",
  "note-pair",
  "note-hover",
  "note-active",
  "note-draft",
] as const;
export type Layer = (typeof LAYERS)[number];

const PRIORITY: Record<Layer, number> = {
  "note-ar": 0,
  "note-en": 0,
  "note-pair": 1,
  "note-hover": 2,
  "note-active": 3,
  "note-draft": 4,
};

export const highlightsSupported = typeof CSS !== "undefined" && "highlights" in CSS;

export function setLayer(layer: Layer, ranges: Iterable<AbstractRange>): void {
  if (!highlightsSupported) return;
  const highlight = new Highlight(...ranges);
  highlight.priority = PRIORITY[layer];
  CSS.highlights.set(layer, highlight);
}

export function clearLayer(layer: Layer): void {
  if (highlightsSupported) CSS.highlights.delete(layer);
}
