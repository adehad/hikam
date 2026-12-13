import { VIEW_KEY, readView, writeStored, type ViewChoice } from "../lib/ui-state.ts";

function applyView(view: ViewChoice): void {
  const root = document.documentElement;
  if (view === "both") delete root.dataset.view;
  else root.dataset.view = view;
}

/** The reading settings in the cog's popover; the layout's inline script applies them before first paint. */
export function initSettings(): void {
  const form = document.querySelector<HTMLFormElement>("[data-settings]");
  if (!form) return;
  const radios = [...form.querySelectorAll<HTMLInputElement>('input[name="view"]')];
  const sync = () => {
    const view = readView(document.documentElement.dataset.view);
    for (const radio of radios) radio.checked = radio.value === view;
  };

  form.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.name !== "view") return;
    const view = readView(input.value);
    applyView(view);
    writeStored(VIEW_KEY, view === "both" ? null : view);
  });
  form.addEventListener("submit", (event) => event.preventDefault());
  // Another tab changed a setting.
  window.addEventListener("storage", (event) => {
    if (event.key !== VIEW_KEY) return;
    applyView(readView(event.newValue));
    sync();
  });
  sync();
}
