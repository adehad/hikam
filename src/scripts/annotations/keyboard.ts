/**
 * Keeps `--keyboard-inset` on the root at the height an on-screen keyboard
 * covers at the foot of the layout viewport. A phone's keyboard shrinks only
 * the visual viewport, so anything fixed to the foot of the page sits under it
 * unless it is lifted by this much.
 */
export function trackKeyboardInset(): void {
  const viewport = window.visualViewport;
  if (!viewport) return;
  const root = document.documentElement;
  const update = () => {
    // A pinch zoom shrinks the visual viewport too, and covers nothing.
    const covered =
      viewport.scale > 1.01 ? 0 : root.clientHeight - viewport.height - viewport.offsetTop;
    root.style.setProperty("--keyboard-inset", `${Math.max(0, Math.round(covered))}px`);
  };
  viewport.addEventListener("resize", update);
  viewport.addEventListener("scroll", update);
  update();
}
