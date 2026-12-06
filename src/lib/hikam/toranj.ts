/**
 * The divider between the Arabic and the English: a small lobed toranj
 * (mandorla) with a gilt flower at its heart and a pendant at each end, in a
 * 48 x 16 box. The gilt takes currentColor and the ground --s-ground, the
 * headpiece's lapis.
 */
export const TORANJ = {
  width: 48,
  height: 16,
  gilt: [
    "M14 8Q15 4.4 18.6 4.5A3 3 0 0 1 24 2.8 3 3 0 0 1 29.4 4.5Q33 4.4 34 8 33 11.6 29.4 11.5A3 3 0 0 1 24 13.2 3 3 0 0 1 18.6 11.5Q15 11.6 14 8Z",
    "M12.5 8C11 6 8.5 6 4 8 8.5 10 11 10 12.5 8Z",
    "M35.5 8C37 6 39.5 6 44 8 39.5 10 37 10 35.5 8Z",
  ],
  ground: "M16.6 8C19 4.9 29 4.9 31.4 8 29 11.1 19 11.1 16.6 8Z",
  /** One of four petals, turned about the centre (24, 8). */
  petal: "M24 8C25.1 7 25.1 5.6 24 4.9 22.9 5.6 22.9 7 24 8Z",
} as const;

const SVG_NS = "http://www.w3.org/2000/svg";

/** The toranj as a DOM node, for dividers built in the browser. */
export function toranjSvg(doc: Document = document): SVGSVGElement {
  const svg = doc.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${TORANJ.width} ${TORANJ.height}`);
  svg.setAttribute("aria-hidden", "true");
  const path = (d: string, fill: string) => {
    const node = doc.createElementNS(SVG_NS, "path");
    node.setAttribute("d", d);
    node.style.fill = fill;
    return node;
  };
  const petals = [0, 90, 180, 270].map((turn) => {
    const petal = path(TORANJ.petal, "currentColor");
    petal.setAttribute("transform", `rotate(${turn} 24 8)`);
    return petal;
  });
  svg.append(
    ...TORANJ.gilt.map((d) => path(d, "currentColor")),
    path(TORANJ.ground, "var(--s-ground)"),
    ...petals,
  );
  return svg;
}
