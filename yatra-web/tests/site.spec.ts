import { expect, test } from "@playwright/test";
import routes from "../src/routes.json" with { type: "json" };
import { mkdir } from "node:fs/promises";
for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920])
  test("Butwal pages at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : width <= 390 ? 844 : 900 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await mkdir("audit/local", { recursive: true });
    for (const [path, meta] of Object.entries(routes)) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveTitle(meta.title);
      await expect(page.locator("h1").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path).toBe(true);
      if ([390, 768, 1440].includes(width)) await page.screenshot({ path: "audit/local/" + meta.slug + "-" + width + ".png", animations: "disabled" });
    }
    await page.goto("/ride/");
    await expect(page).toHaveTitle("GALLI • Butwal Dispatch");
    await expect(page.locator("#brand")).toHaveText("GALLI");
    expect(errors).toEqual([]);
  });
