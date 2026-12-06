let touched = matchMedia("(pointer: coarse)").matches;
document.addEventListener(
  "pointerdown",
  (event) => {
    touched = event.pointerType === "touch";
  },
  { capture: true },
);

/** Whether the last press on the page was a finger, for gestures that differ on touch. */
export function lastPressWasTouch(): boolean {
  return touched;
}
