import { expect, test } from "@playwright/test";
import routes from "../src/routes.json" with { type: "json" };
import { mkdir } from "node:fs/promises";
for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920])
  test("all routes at " + width, async ({ page }) => {
    test.setTimeout(180000);
    await page.setViewportSize({
      width,
      height: width === 768 ? 1024 : width <= 390 ? 844 : 900,
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await mkdir("audit/local", { recursive: true });
    for (const [path, meta] of Object.entries(routes)) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveTitle(meta.title);
      await page.locator('html[data-ready="true"]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("h1").first()).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        path,
      ).toBe(true);
      if ([390, 768, 1440].includes(width))
        await page.screenshot({
          path: "audit/local/" + meta.slug + "-" + width + ".png",
          animations: "disabled",
        });
    }
    expect(errors).toEqual([]);
  });
test("launcher, landmark links and contact validation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Dusk", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Dusk", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Behind the bike" }).click();
  await page.locator("#about0 summary").click();
  await page.goto("/places/");
  await page.getByRole("link", { name: "Asan", exact: true }).click();
  await expect(page.locator("h1")).toContainText("Asan");
  await expect(
    page.getByRole("link", { name: "Ride here", exact: true }),
  ).toHaveAttribute("href", "https://yatrakathmandu.com/#at=asan");
  await page.goto("/contact/");
  await page.locator("#send").click();
  await expect(page.locator("#hint")).toContainText("Write your message");
  await page.locator("#msg").fill("Test route");
  await expect(page.locator("#other")).toHaveAttribute("href", /Test%20route/);
});
test("street local receipt", async ({ page }) => {
  await page.goto("/my-street/");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(page.getByRole("alert").first()).toContainText("Choose");
  await page.getByRole("button", { name: "Use map centre" }).click();
  await page.locator("input[type=file]").setInputFiles({
    name: "street.png",
    mimeType: "image/png",
    buffer: Buffer.from("image"),
  });
  await page.locator("#ok").check();
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(
    page.getByRole("heading", { name: "Saved on this device" }),
  ).toBeVisible();
});
