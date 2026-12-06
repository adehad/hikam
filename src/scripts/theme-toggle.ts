import {
  THEME_KEY,
  isThemeChoice,
  nextThemeChoice,
  writeStored,
  type ThemeChoice,
} from "../lib/ui-state.ts";

const LABELS: Record<ThemeChoice, string> = {
  auto: "Auto (follows system)",
  light: "Light",
  dark: "Dark",
};

function apply(choice: ThemeChoice): void {
  const root = document.documentElement;
  if (choice === "auto") delete root.dataset.theme;
  else root.dataset.theme = choice;
  root.dataset.themeChoice = choice;

  const label = `Theme: ${LABELS[choice]}. Switch to ${LABELS[nextThemeChoice(choice)]}`;
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")) {
    button.setAttribute("aria-label", label);
    button.dataset["tip"] = `Theme: ${LABELS[choice]}`;
  }
}

function current(): ThemeChoice {
  const choice = document.documentElement.dataset.themeChoice;
  return isThemeChoice(choice) ? choice : "auto";
}

export function initThemeToggle(): void {
  apply(current());
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")) {
    button.addEventListener("click", () => {
      const choice = nextThemeChoice(current());
      apply(choice);
      writeStored(THEME_KEY, choice === "auto" ? null : choice);
    });
  }
  // Another tab changed the theme.
  window.addEventListener("storage", (event) => {
    if (event.key !== THEME_KEY) return;
    apply(isThemeChoice(event.newValue) ? event.newValue : "auto");
  });
}
