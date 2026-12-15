/** localStorage keys, shared by the pre-paint inline script and the client modules. */
export const THEME_KEY = "hikam-theme";
export const SIDEBAR_KEY = "hikam-sidebar";
export const SEARCH_NOTES_KEY = "hikam-search-notes";
/** Which languages of the aphorisms are shown: "ar" or "en"; both when unset. */
export const VIEW_KEY = "hikam-view";
/** "off" hides the commentary works' book icon and panel; on when unset. */
export const COMMENTARY_KEY = "hikam-commentary";
/** The commentary panel's state, carried from one aphorism to the next: see readCommentaryPanel. */
export const COMMENTARY_PANEL_KEY = "hikam-commentary-panel";
/** The number of the aphorism last opened, for the home page's "continue reading" link. */
export const LAST_READ_KEY = "hikam-last-read";
/**
 * Set at sign-in so only the master's browser asks the API about its session;
 * the session itself is an HttpOnly cookie that scripts cannot see.
 */
export const EDITOR_HINT_KEY = "hikam-editor";
/** "off" while the signed-in master has switched editing off to read the page as a reader. */
export const EDITING_KEY = "hikam-editing";
/** The editing tool last chosen: "text" or "annotate". */
export const EDIT_TOOL_KEY = "hikam-edit-tool";

export const THEME_CHOICES = ["auto", "light", "dark"] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return THEME_CHOICES.some((choice) => choice === value);
}

export function nextThemeChoice(choice: ThemeChoice): ThemeChoice {
  return THEME_CHOICES[(THEME_CHOICES.indexOf(choice) + 1) % THEME_CHOICES.length] ?? "auto";
}

export const VIEW_CHOICES = ["ar", "both", "en"] as const;
export type ViewChoice = (typeof VIEW_CHOICES)[number];

/** Any value that is not a stored choice reads as both languages. */
export function readView(stored: string | null | undefined): ViewChoice {
  return VIEW_CHOICES.find((choice) => choice === stored) ?? "both";
}

export type CommentaryLayout = "attached" | "full";

export type CommentaryPanelState = {
  open: boolean;
  /** The work last chosen; null until the reader picks one. */
  work: string | null;
  layout: CommentaryLayout;
};

/** Stored JSON that is missing, malformed or partial falls back field by field. */
export function readCommentaryPanel(stored: string | null): CommentaryPanelState {
  let value: unknown = null;
  try {
    value = stored === null ? null : JSON.parse(stored);
  } catch {
    // Treated as nothing stored.
  }
  const record =
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    open: record["open"] === true,
    work: typeof record["work"] === "string" ? record["work"] : null,
    layout: record["layout"] === "full" ? "full" : "attached",
  };
}

/** Storage can throw when site data is blocked; the UI must still work without it. */
export function writeStored(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Preference simply isn't remembered.
  }
}

export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
