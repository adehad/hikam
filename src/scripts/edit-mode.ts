import { SessionSchema, api } from "../lib/api-client.ts";
import { EDITING_KEY, EDITOR_HINT_KEY, readStored, writeStored } from "../lib/ui-state.ts";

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
 * them. The layout renders all three hidden for readers.
 */
function showEditorControls(): void {
  for (const section of document.querySelectorAll<HTMLElement>('[data-menu-section="editor"]')) {
    section.hidden = false;
  }
  for (const toggle of document.querySelectorAll<HTMLElement>("[data-editor-toggle]")) {
    toggle.hidden = false;
    toggle.addEventListener("click", () => setEditing(!isEditing()));
  }
  for (const logout of document.querySelectorAll<HTMLElement>("[data-editor-logout]")) {
    logout.hidden = false;
    logout.addEventListener("click", () => void signOut());
  }
}
