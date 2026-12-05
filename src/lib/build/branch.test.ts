import { describe, expect, test } from "bun:test";
import { previewBranch } from "./branch.ts";

describe("previewBranch", () => {
  test("a local build with no CI variables is not a preview", () => {
    expect(previewBranch({})).toBeNull();
  });

  test("the reviewed branch is not a preview", () => {
    expect(previewBranch({ GITHUB_REF_NAME: "main" })).toBeNull();
    expect(previewBranch({ WORKERS_CI_BRANCH: "main" })).toBeNull();
  });

  test("any other branch is a preview", () => {
    expect(previewBranch({ GITHUB_REF_NAME: "add-content" })).toBe("add-content");
    expect(previewBranch({ WORKERS_CI_BRANCH: "feat/editor" })).toBe("feat/editor");
  });

  test("a pull request names its source branch, not the merge ref", () => {
    expect(previewBranch({ GITHUB_HEAD_REF: "add-content", GITHUB_REF_NAME: "12/merge" })).toBe(
      "add-content",
    );
  });

  test("HIKAM_BRANCH overrides CI, including back to main", () => {
    expect(previewBranch({ HIKAM_BRANCH: "try", GITHUB_REF_NAME: "main" })).toBe("try");
    expect(previewBranch({ HIKAM_BRANCH: "main", GITHUB_REF_NAME: "add-content" })).toBeNull();
  });

  test("empty variables are ignored", () => {
    expect(previewBranch({ GITHUB_HEAD_REF: "", GITHUB_REF_NAME: "add-content" })).toBe(
      "add-content",
    );
  });
});
