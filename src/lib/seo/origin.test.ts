import { describe, expect, test } from "bun:test";
import { PRODUCTION_ORIGIN, siteOrigin } from "./origin.ts";

describe("siteOrigin", () => {
  test("a local build and the reviewed branch use production", () => {
    expect(siteOrigin({})).toBe(PRODUCTION_ORIGIN);
    expect(siteOrigin({ GITHUB_REF_NAME: "main" })).toBe(PRODUCTION_ORIGIN);
  });

  test("a branch build uses its Workers Preview origin", () => {
    expect(siteOrigin({ GITHUB_REF_NAME: "add-content" })).toBe(
      "https://add-content-hikam.adehad.workers.dev",
    );
  });

  test("a branch name becomes a DNS label", () => {
    expect(siteOrigin({ GITHUB_REF_NAME: "feat/Og_Previews" })).toBe(
      "https://feat-og-previews-hikam.adehad.workers.dev",
    );
  });

  test("HIKAM_SITE_URL overrides and loses any path or trailing slash", () => {
    expect(siteOrigin({ GITHUB_REF_NAME: "x", HIKAM_SITE_URL: "https://example.org/base/" })).toBe(
      "https://example.org",
    );
  });
});
