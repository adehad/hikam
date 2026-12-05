import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { FIXTURE_NUMBER, fixtureCommentaries, noRevisions } from "./fixtures.ts";

const OUTPUT_DIR = resolve(import.meta.dirname, "../../public/screenshots");

const FORM_FACTORS = {
  wide: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
  narrow: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
} as const;

const APHORISM = `/hikam/${FIXTURE_NUMBER}`;
const OPEN_NOTE = `${APHORISM}#note-fixture-pledge`;

/** The static preview has no API; answer it from the fixtures. */
async function fixtureApi(page: Page): Promise<void> {
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/text")) return route.fulfill({ json: noRevisions });
    if (path === `/api/hikam/hikmah-${String(FIXTURE_NUMBER).padStart(3, "0")}/commentaries`) {
      return route.fulfill({ json: fixtureCommentaries });
    }
    if (path.endsWith("/commentaries")) return route.fulfill({ json: { commentaries: [] } });
    return route.fulfill({ status: 404, json: { error: "not in the screenshot fixtures" } });
  });
}

async function settle(page: Page): Promise<void> {
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('30px "Aref Ruqaa"', "الحكمة"),
      document.fonts.load('30px "Amiri"', "الحكمة"),
      document.fonts.load('30px "Uthmanic Hafs"', "ٱللَّهِ"),
    ]);
    await document.fonts.ready;
  });
}

async function openAphorism(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await expect(page.locator("[data-legend]")).toBeVisible();
  if (url.includes("#note-")) await expect(page.locator("#hashiya")).toBeVisible();
}

async function shoot(page: Page, name: string): Promise<void> {
  await settle(page);
  await page.screenshot({ path: resolve(OUTPUT_DIR, `${name}.png`), animations: "disabled" });
}

for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme}`, () => {
    test.describe("wide", () => {
      test.use({ ...FORM_FACTORS.wide, colorScheme: scheme });
      test.beforeEach(({ page }) => fixtureApi(page));

      test("home", async ({ page }) => {
        await page.goto("/");
        await shoot(page, `home-wide-${scheme}`);
      });

      test("aphorism with a note open", async ({ page }) => {
        await openAphorism(page, OPEN_NOTE);
        await shoot(page, `aphorism-wide-${scheme}`);
      });

      test("search results", async ({ page }) => {
        await page.goto("/");
        await page.locator("[data-search-open]").click();
        await page.locator("#search-input").fill("despair");
        await expect(page.locator("#search-status")).toHaveText(/\d+ aphorisms?/);
        await page.locator("#search-input").blur();
        await shoot(page, `search-wide-${scheme}`);
      });

      test("glossary", async ({ page }) => {
        await page.goto("/glossary");
        await shoot(page, `glossary-wide-${scheme}`);
      });
    });

    test.describe("narrow", () => {
      test.use({ ...FORM_FACTORS.narrow, colorScheme: scheme });
      test.beforeEach(({ page }) => fixtureApi(page));

      test("aphorism with a note in the sheet", async ({ page }) => {
        await openAphorism(page, OPEN_NOTE);
        await shoot(page, `aphorism-narrow-${scheme}`);
      });

      test("drawer", async ({ page }) => {
        await openAphorism(page, APHORISM);
        await page.locator("#sidebar-toggle").click();
        await expect(page.locator("html")).toHaveAttribute("data-drawer", "open");
        await shoot(page, `drawer-narrow-${scheme}`);
      });
    });
  });
}
