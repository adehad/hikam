/** The branch whose deploy is the reviewed site. */
export const REVIEWED_BRANCH = "main";

type Env = Record<string, string | undefined>;

/**
 * The branch this build comes from, or null when it is the reviewed branch or
 * unknown (a local build). HIKAM_BRANCH overrides the CI variables. On a pull
 * request GitHub sets GITHUB_HEAD_REF to the source branch and GITHUB_REF_NAME
 * to the merge ref, so the head ref wins.
 */
export function previewBranch(env: Env): string | null {
  const branch = [
    env["HIKAM_BRANCH"],
    env["WORKERS_CI_BRANCH"],
    env["GITHUB_HEAD_REF"],
    env["GITHUB_REF_NAME"],
  ].find((name) => name !== undefined && name.trim() !== "");
  const name = branch?.trim();
  return name === undefined || name === REVIEWED_BRANCH ? null : name;
}
