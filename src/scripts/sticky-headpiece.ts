/**
 * Compacts the aphorism headpiece while it is stuck under the top bar.
 *
 * The headpiece shrinks when it sticks, so the spacer after the bar grows by
 * the same amount and the text below keeps its place instead of jumping up.
 * Both change with one transition, so their sum stays constant throughout.
 * The spacer has height rather than the bar a margin, because a margin would
 * collapse with the top margin of the text below and not add to it.
 */
export function initStickyHeadpiece(): void {
  const bar = document.querySelector<HTMLElement>("[data-headpiece-bar]");
  const sentinel = document.querySelector<HTMLElement>("[data-headpiece-sentinel]");
  const spacer = document.querySelector<HTMLElement>("[data-headpiece-give]");
  const frame = bar?.querySelector<HTMLElement>(".sarlawh-frame");
  if (!bar || !sentinel || !spacer || !frame) return;

  const setStuck = (stuck: boolean) => {
    if (stuck === bar.hasAttribute("data-stuck")) return;
    if (stuck) {
      spacer.style.height = `${Math.max(0, fullHeight(frame) - compactHeight(bar))}px`;
    } else {
      spacer.style.removeProperty("height");
    }
    bar.toggleAttribute("data-stuck", stuck);
  };

  // The sentinel sits just above the bar, so it passes under the top bar
  // exactly when the bar starts to stick.
  let observer: IntersectionObserver | null = null;
  const observe = () => {
    observer?.disconnect();
    const top = parseFloat(getComputedStyle(bar).top) || 0;
    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setStuck(!entry.isIntersecting && entry.boundingClientRect.top < top);
      },
      { rootMargin: `-${Math.ceil(top)}px 0px 0px 0px` },
    );
    observer.observe(sentinel);
  };
  observe();
  window.addEventListener("resize", () => {
    setStuck(false);
    observe();
  });
}

/**
 * The art's unstuck height: the frame shows the heading's --crop-w of the art's
 * 600 x 96 user units across the heading's width. Read from the heading, whose
 * width and crop the stuck state does not change, so a transition still running
 * cannot skew it.
 */
function fullHeight(frame: HTMLElement): number {
  const heading = frame.parentElement;
  if (!heading) return 0;
  const cropWidth = parseFloat(getComputedStyle(heading).getPropertyValue("--crop-w")) || 600;
  return (heading.clientWidth * 96) / cropWidth;
}

/** --headpiece-compact is registered as a <length>, so it computes to pixels. */
function compactHeight(bar: HTMLElement): number {
  return parseFloat(getComputedStyle(bar).getPropertyValue("--headpiece-compact")) || 0;
}
