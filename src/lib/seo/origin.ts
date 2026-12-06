import { previewBranch } from "../build/branch.ts";

export const PRODUCTION_ORIGIN = "https://hikam.adehad.workers.dev";

type Env = Record<string, string | undefined>;

/** Workers Preview hostnames name the branch as a DNS label ahead of the Worker name. */
function previewLabel(branch: string): string {
  return branch
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
}

/**
 * The origin this build is served from, without a trailing slash. HIKAM_SITE_URL
 * overrides; otherwise a branch build gets its Workers Preview origin and the
 * reviewed branch (or a local build) the production one.
 */
export function siteOrigin(env: Env): string {
  const override = env["HIKAM_SITE_URL"]?.trim();
  if (override) return new URL(override).origin;
  const branch = previewBranch(env);
  const label = branch === null ? "" : previewLabel(branch);
  if (label === "") return PRODUCTION_ORIGIN;
  const { protocol, host } = new URL(PRODUCTION_ORIGIN);
  return `${protocol}//${label}-${host}`;
}
