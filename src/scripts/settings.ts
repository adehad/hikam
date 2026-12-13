import {
  COMMENTARY_KEY,
  VIEW_KEY,
  readView,
  writeStored,
  type ViewChoice,
} from "../lib/ui-state.ts";

function applyView(view: ViewChoice): void {
  const root = document.documentElement;
  if (view === "both") delete root.dataset.view;
  else root.dataset.view = view;
}

function applyCommentary(on: boolean): void {
  const root = document.documentElement;
  if (on) delete root.dataset.commentary;
  else root.dataset.commentary = "off";
}

/** The reading settings in the cog's popover; the layout's inline script applies them before first paint. */
export function initSettings(): void {
  const form = document.querySelector<HTMLFormElement>("[data-settings]");
  if (!form) return;
  const radios = [...form.querySelectorAll<HTMLInputElement>('input[name="view"]')];
  const commentaryRadios = [...form.querySelectorAll<HTMLInputElement>('input[name="commentary"]')];
  const sync = () => {
    const root = document.documentElement;
    const view = readView(root.dataset.view);
    for (const radio of radios) radio.checked = radio.value === view;
    const commentary = root.dataset.commentary === "off" ? "off" : "on";
    for (const radio of commentaryRadios) radio.checked = radio.value === commentary;
  };

  form.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    if (input.name === "view") {
      const view = readView(input.value);
      applyView(view);
      writeStored(VIEW_KEY, view === "both" ? null : view);
    } else if (input.name === "commentary") {
      const on = input.value !== "off";
      applyCommentary(on);
      writeStored(COMMENTARY_KEY, on ? null : "off");
    }
  });
  form.addEventListener("submit", (event) => event.preventDefault());
  // Another tab changed a setting.
  window.addEventListener("storage", (event) => {
    if (event.key === VIEW_KEY) applyView(readView(event.newValue));
    else if (event.key === COMMENTARY_KEY) applyCommentary(event.newValue !== "off");
    else return;
    sync();
  });
  sync();
}
