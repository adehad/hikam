/**
 * Map between character offsets in a base text and DOM positions inside the
 * element that shows it. Note markers are inserted into that element, so text
 * inside [data-marker] is skipped: offsets always count base-text characters.
 */

function textNodes(container: Element): Text[] {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest("[data-marker]")
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  const nodes: Text[] = [];
  for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) nodes.push(n as Text);
  return nodes;
}

/** The DOM position of a base-text offset; `affinity` picks the side at a node boundary. */
function position(
  container: Element,
  offset: number,
  affinity: "start" | "end",
): [Text, number] | null {
  let seen = 0;
  const nodes = textNodes(container);
  for (const node of nodes) {
    const length = node.data.length;
    const inside = affinity === "start" ? offset < seen + length : offset <= seen + length;
    if (inside) return [node, offset - seen];
    seen += length;
  }
  const last = nodes.at(-1);
  return last && offset === seen ? [last, last.data.length] : null;
}

export function rangeFromOffsets(container: Element, start: number, end: number): Range | null {
  const from = position(container, start, "start");
  const to = position(container, end, "end");
  if (from === null || to === null) return null;
  const range = document.createRange();
  range.setStart(...from);
  range.setEnd(...to);
  return range;
}

/** Base-text offset of a DOM point inside `container`, or null when it lies outside the text. */
export function offsetOf(container: Element, node: Node, offset: number): number | null {
  if (!container.contains(node)) return null;
  let seen = 0;
  for (const text of textNodes(container)) {
    if (text === node) return seen + offset;
    // A point between element children: count the text before it.
    const point = document.createRange();
    point.setStart(node, offset);
    if (point.comparePoint(text, 0) > 0) return seen;
    seen += text.data.length;
  }
  return seen;
}

export function offsetsFromRange(
  container: Element,
  range: Range,
): { start: number; end: number } | null {
  const start = offsetOf(container, range.startContainer, range.startOffset);
  const end = offsetOf(container, range.endContainer, range.endOffset);
  if (start === null || end === null || end <= start) return null;
  return { start, end };
}

/** Base-text offset under a viewport point. */
export function offsetAtPoint(container: Element, x: number, y: number): number | undefined {
  const caret = document.caretPositionFromPoint?.(x, y);
  if (caret) return offsetOf(container, caret.offsetNode, caret.offset) ?? undefined;
  const range = document.caretRangeFromPoint?.(x, y);
  if (range) return offsetOf(container, range.startContainer, range.startOffset) ?? undefined;
  return undefined;
}
