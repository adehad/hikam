import { SessionSchema, api } from "../lib/api-client.ts";
import { EDITOR_HINT_KEY, readStored, writeStored } from "../lib/ui-state.ts";

const PENCIL =
  '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 16.5l.9-3.6L13 4.3a1.5 1.5 0 0 1 2.1 0l.6.6a1.5 1.5 0 0 1 0 2.1l-8.6 8.6zM11.6 5.7l2.7 2.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const SIGN_OUT =
  '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 3.5H4.5v13H8M12 6.5l3.5 3.5-3.5 3.5M15.5 10H8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let session: Promise<boolean> | null = null;

/**
 * Whether this browser holds the master's session. Only a browser that signed
 * in at /edit asks the API, so a stale hint costs one request and readers none.
 * A live session marks the top bar with the edit-mode pencil.
 */
export function editSession(): Promise<boolean> {
  session ??= checkSession();
  return session;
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
  showEditMode();
  return true;
}

function showEditMode(): void {
  const topbar = document.querySelector(".topbar");
  if (!topbar || topbar.querySelector("[data-edit-mode]")) return;
  const bar = document.createElement("div");
  bar.className = "edit-mode";
  bar.dataset["editMode"] = "";

  const badge = document.createElement("span");
  badge.className = "edit-mode-badge";
  badge.setAttribute("role", "img");
  badge.setAttribute("aria-label", "Edit mode: signed in as editor");
  badge.title = "Edit mode";
  badge.innerHTML = PENCIL;

  const signOut = document.createElement("button");
  signOut.type = "button";
  signOut.className = "icon-button";
  signOut.setAttribute("aria-label", "Sign out");
  signOut.title = "Sign out";
  signOut.innerHTML = SIGN_OUT;
  signOut.addEventListener("click", async () => {
    await api("/auth/logout", SessionSchema, { method: "POST", json: {} }).catch(() => {});
    writeStored(EDITOR_HINT_KEY, null);
    location.reload();
  });

  bar.append(badge, signOut);
  topbar.querySelector(".theme-toggle")?.before(bar);
}
