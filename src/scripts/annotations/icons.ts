/**
 * Thin-stroke icons for the editing controls, drawn on a 20-unit grid like
 * src/components/PencilIcon.astro. Each is decorative: the button carries the name.
 */
const PATHS = {
  pencil:
    "M3.5 16.5l.9-3.6L13 4.3a1.5 1.5 0 0 1 2.1 0l.6.6a1.5 1.5 0 0 1 0 2.1l-8.6 8.6zM11.6 5.7l2.7 2.7",
  check: "M4 10.5l3.8 3.8L16 6",
  close: "M5 5l10 10M15 5 5 15",
  trash: "M4 6h12M8 6V4h4v2M5.5 6l.8 10h7.4l.8-10M8.5 9v4.5M11.5 9v4.5",
  annotate: "M4 4.5h12v8.5h-6.5L6 16v-3H4zM10 6.5v4.5M7.75 8.75h4.5",
  text: "M7 3.5c1.7 0 3 .6 3 2v9c0 1.4 1.3 2 3 2M13 3.5c-1.7 0-3 .6-3 2M7 16.5c1.7 0 3-.6 3-2M8 10h4",
  pair: "M2.5 4h7v5.5H6.5L4.5 11.5V9.5h-2zM10.5 8.5h7v5.5h-2v2l-2-2h-3zM9.5 6.5h1.5M9 11h1.5",
  note: "M5 3.5h7l3 3v10H5zM12 3.5v3h3M7.5 9.5h5M7.5 12.5h5",
  plus: "M10 4.5v11M4.5 10h11",
  minus: "M4.5 10h11",
  up: "M10 15.5v-11M5.5 9 10 4.5 14.5 9",
  down: "M10 4.5v11M5.5 11l4.5 4.5 4.5-4.5",
  link: "M8.5 11.5l3-3M7 9.5l-1.6 1.6a2.5 2.5 0 0 0 3.5 3.5L10.5 13M13 10.5l1.6-1.6a2.5 2.5 0 0 0-3.5-3.5L9.5 7",
  term: "M4.5 4h4.5a2 2 0 0 1 2 2v10a1.6 1.6 0 0 0-1.6-1.6H4.5zM15.5 4H11a2 2 0 0 0-2 2M15.5 4v10.4h-4.9",
  verse:
    "M10 3.5l1.6 2.3 2.7-.8-.3 2.8 2.5 1.2-1.9 2 1.1 2.6-2.8.3-.6 2.7-2.3-1.6-2.3 1.6-.6-2.7-2.8-.3 1.1-2.6-1.9-2 2.5-1.2-.3-2.8 2.7.8z",
  quote: "M4.5 4.5v11M8 6h7.5M8 10h7.5M8 14h5",
  details: "M3.5 6h8M14.5 6h2M3.5 14h2M8.5 14h8M13 4.5v3M7 12.5v3",
  share: "M10 12.5v-9M6.75 6.75 10 3.5l3.25 3.25M6 9.5H4.5v7h11v-7H14",
  cite: "M4 9.5h4v4.5H4zM4 9.5c0-2.4.9-3.8 3-4.5M11.5 9.5h4v4.5h-4zM11.5 9.5c0-2.4.9-3.8 3-4.5",
} as const;

export type IconName = keyof typeof PATHS;

export function icon(name: IconName, size = 18): string {
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 20 20" aria-hidden="true">` +
    `<path d="${PATHS[name]}" fill="none" stroke="currentColor" stroke-width="1.5" ` +
    `stroke-linecap="round" stroke-linejoin="round"/></svg>`
  );
}

/** An icon-only button: `label` is both its accessible name and its tooltip. */
export function iconButton(
  name: IconName,
  label: string,
  onClick: (event: MouseEvent) => void | Promise<void>,
  className = "",
): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `edit-icon ${className}`.trim();
  button.setAttribute("aria-label", label);
  button.title = label;
  button.innerHTML = icon(name);
  button.addEventListener("click", (event) => void onClick(event));
  return button;
}

/**
 * A toolbar with one tab stop. Native `focusgroup` provides the arrow keys
 * where supported; elsewhere a roving tabindex does the same.
 */
export function toolbar(label: string, className = ""): HTMLDivElement {
  const bar = document.createElement("div");
  bar.className = className;
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", label);
  bar.setAttribute("focusgroup", "toolbar wrap");
  if (!("focusGroup" in HTMLElement.prototype)) rovingTabindex(bar);
  return bar;
}

function rovingTabindex(bar: HTMLElement): void {
  const items = () =>
    [...bar.querySelectorAll<HTMLElement>("button")].filter((b) => !b.closest("[hidden]"));
  const activate = (target: HTMLElement) => {
    for (const item of items()) item.tabIndex = item === target ? 0 : -1;
  };
  new MutationObserver(() => {
    const list = items();
    if (!list.some((b) => b.tabIndex === 0) && list[0]) activate(list[0]);
    for (const b of list) if (b.tabIndex !== 0) b.tabIndex = -1;
  }).observe(bar, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["hidden"],
  });
  bar.addEventListener("focusin", (event) => {
    if (event.target instanceof HTMLElement && items().includes(event.target)) {
      activate(event.target);
    }
  });
  bar.addEventListener("keydown", (event) => {
    const list = items();
    const at = list.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const rtl = getComputedStyle(bar).direction === "rtl";
    const steps: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    };
    let next: number | undefined;
    if (event.key in steps) next = (at + (steps[event.key] ?? 0) + list.length) % list.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = list.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    list[next]?.focus();
  });
}
