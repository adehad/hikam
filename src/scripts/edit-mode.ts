import { SessionSchema, api } from "../lib/api-client.ts";
import { EDITING_KEY, EDITOR_HINT_KEY, readStored, writeStored } from "../lib/ui-state.ts";
import { icon } from "./annotations/icons.ts";

/** Fired on document when editing is switched on or off. */
export const EDITING_EVENT = "hikam:editing";

let session: Promise<boolean> | null = null;

/**
 * Whether this browser holds the master's session. Only a browser that signed
 * in at /edit asks the API, so a stale hint costs one request and readers none.
 * A live session shows the editor controls.
 */
export function editSession(): Promise<boolean> {
  session ??= checkSession();
  return session;
}

/** Signed in with editing switched on: text is click-to-edit and selections can be annotated. */
export function isEditing(): boolean {
  return document.documentElement.dataset["editing"] !== undefined;
}

async function checkSession(): Promise<boolean> {
  if (readStored(EDITOR_HINT_KEY) === null) return false;
  const authenticated = await api("/auth/session", SessionSchema)
    .then((s) => s.authenticated)
    .catch(() => false);
  if (!authenticated) {
    writeStored(EDITOR_HINT_KEY, null);
    return false;
  }
  document.documentElement.dataset["master"] = "";
  showEditorControls();
  setEditing(readStored(EDITING_KEY) !== "off");
  return true;
}

function setEditing(on: boolean): void {
  const root = document.documentElement;
  if (on) root.dataset["editing"] = "";
  else delete root.dataset["editing"];
  writeStored(EDITING_KEY, on ? null : "off");
  for (const toggle of document.querySelectorAll("[data-editor-toggle]")) {
    toggle.setAttribute("aria-pressed", String(on));
  }
  document.dispatchEvent(new CustomEvent(EDITING_EVENT, { detail: on }));
}

async function signOut(): Promise<void> {
  await api("/auth/logout", SessionSchema, { method: "POST", json: {} }).catch(() => {});
  writeStored(EDITOR_HINT_KEY, null);
  location.reload();
}

/**
 * Bind the shell's editor controls: `[data-editor-toggle]` switches editing,
 * `[data-editor-logout]` signs out, and `[data-menu-section="editor"]` holds
 * them; all start hidden for readers. Without them in the shell, a toggle
 * and a sign-out button are added to the top bar.
 */
function showEditorControls(): void {
  let toggles = [...document.querySelectorAll<HTMLElement>("[data-editor-toggle]")];
  let logouts = [...document.querySelectorAll<HTMLElement>("[data-editor-logout]")];
  if (toggles.length === 0 || logouts.length === 0) {
    const bar = topbarControls();
    if (bar && toggles.length === 0) toggles = [bar.toggle];
    if (bar && logouts.length === 0) logouts = [bar.logout];
  }
  for (const section of document.querySelectorAll<HTMLElement>('[data-menu-section="editor"]')) {
    section.hidden = false;
  }
  for (const toggle of toggles) {
    toggle.hidden = false;
    toggle.addEventListener("click", () => setEditing(!isEditing()));
  }
  for (const logout of logouts) {
    logout.hidden = false;
    logout.addEventListener("click", () => void signOut());
  }
}

function topbarControls(): { toggle: HTMLElement; logout: HTMLElement } | null {
  const topbar = document.querySelector(".topbar");
  if (!topbar) return null;
  const bar = document.createElement("div");
  bar.className = "edit-mode";

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "edit-mode-badge";
  toggle.dataset["editorToggle"] = "";
  toggle.setAttribute("aria-label", "Edit mode");
  toggle.title = "Edit mode: click text to edit, select words to annotate";
  toggle.innerHTML = icon("pencil", 20);

  const logout = document.createElement("button");
  logout.type = "button";
  logout.className = "icon-button";
  logout.dataset["editorLogout"] = "";
  logout.setAttribute("aria-label", "Sign out");
  logout.title = "Sign out";
  logout.innerHTML = icon("signOut", 18);

  bar.append(toggle, logout);
  topbar.querySelector(".theme-toggle")?.before(bar);
  return { toggle, logout };
}
