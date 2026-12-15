import { fromSearchParams, PrintThemeSchema, type PrintOptions } from "../../lib/print/options.ts";
import { describeSelection, parseSelection } from "../../lib/print/selection.ts";

/**
 * The export form submits as a plain GET to the print view. This fills it from
 * the query string (so "Change selection" comes back to the same choices),
 * defaults the theme to the one the site is showing, checks the selection as
 * it is typed, and shows the matching CLI command.
 */
export function initExportForm(): void {
  const form = document.querySelector<HTMLFormElement>("[data-export-form]");
  if (!form) return;
  const numbers = JSON.parse(form.dataset.numbers ?? "[]") as number[];
  const setInput = form.elements.namedItem("set") as HTMLInputElement;
  const status = form.querySelector<HTMLElement>("[data-set-status]");
  const cli = form.querySelector<HTMLElement>("[data-cli]");

  const params = new URLSearchParams(location.search);
  const initial = fromSearchParams(params);
  setInput.value = initial.set;
  check(form, "size", initial.size);
  const theme = PrintThemeSchema.safeParse(params.get("theme"));
  check(form, "theme", theme.success ? theme.data : siteTheme());
  (form.elements.namedItem("annotations") as HTMLInputElement).checked = initial.annotations;
  (form.elements.namedItem("notes") as HTMLInputElement).checked = initial.notes;

  const update = () => {
    const selection = parseSelection(setInput.value, numbers);
    if (status) {
      if (setInput.value.trim() === "") {
        status.textContent = "";
        delete status.dataset.invalid;
      } else if (selection.ok) {
        const n = selection.numbers.length;
        status.textContent = `${n} ${n === 1 ? "aphorism" : "aphorisms"}: ${describeSelection(selection.numbers)}`;
        delete status.dataset.invalid;
      } else {
        status.textContent = selection.error;
        status.dataset.invalid = "";
      }
    }
    setInput.setCustomValidity(selection.ok ? "" : selection.error);
    if (cli) cli.textContent = command(read(form));
  };

  form.querySelector("[data-all]")?.addEventListener("click", () => {
    setInput.value = "all";
    update();
  });
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  update();
}

function siteTheme(): PrintOptions["theme"] {
  const pinned = document.documentElement.dataset.theme;
  if (pinned === "light" || pinned === "dark") return pinned;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function check(form: HTMLFormElement, name: string, value: string): void {
  const input = form.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
  if (input) input.checked = true;
}

function read(form: HTMLFormElement): PrintOptions {
  const params = new URLSearchParams();
  for (const [key, value] of new FormData(form)) {
    if (typeof value === "string") params.set(key, value);
  }
  return fromSearchParams(params);
}

function command(options: PrintOptions): string {
  const set = options.set.trim() || "1";
  const parts = [
    "bun run export:pdf --",
    "--set",
    quote(set),
    "--size",
    options.size,
    "--theme",
    options.theme,
  ];
  if (options.annotations) parts.push("--annotations", "--api", location.origin);
  if (options.notes) parts.push("--notes");
  return parts.join(" ");
}

function quote(value: string): string {
  return /^[\w:-]+$/.test(value) ? value : `"${value.replace(/"/g, "")}"`;
}
