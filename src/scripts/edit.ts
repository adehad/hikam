import { ApiError, SessionSchema, api } from "../lib/api-client.ts";
import { EDITOR_HINT_KEY, writeStored } from "../lib/ui-state.ts";

/** Only same-site paths, so the sign-in page cannot be used as an open redirect. */
export function safeNext(next: string | null): string {
  return next !== null && /^\/(?!\/)/.test(next) && !next.includes("\\") ? next : "/";
}

export function initSignIn(): void {
  const form = document.querySelector<HTMLFormElement>("[data-sign-in]");
  const status = document.querySelector<HTMLElement>("[data-sign-in-status]");
  const button = document.querySelector<HTMLButtonElement>("[data-sign-in-button]");
  if (!form || !status || !button) return;
  const busy = (on: boolean) => {
    button.disabled = on;
    if (on) button.setAttribute("aria-busy", "true");
    else button.removeAttribute("aria-busy");
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = new FormData(form).get("password");
    if (typeof password !== "string" || password === "") return;
    status.textContent = "";
    busy(true);
    try {
      await api("/auth/login", SessionSchema, { method: "POST", json: { password } });
      writeStored(EDITOR_HINT_KEY, "1");
      location.assign(safeNext(new URLSearchParams(location.search).get("next")));
    } catch (error) {
      busy(false);
      status.textContent = error instanceof ApiError ? error.message : "Sign-in failed.";
    }
  });
}
