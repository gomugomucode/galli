import { expect, test } from "@playwright/test";
import pages from "../src/routes.json" with { type: "json" };
test("all rendered internal page links resolve", async ({ page }) => {
  const missing = new Set<string>();
  for (const path of Object.keys(pages)) {
    await page.goto(path);
    await page.locator("h1").first().waitFor();
    for (const href of await page.locator("a[href]").evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href))) {
      const u = new URL(href);
      if (u.origin === new URL(page.url()).origin && !(u.pathname in pages) && !u.pathname.startsWith("/ride/")) missing.add(u.pathname);
    }
  }
  expect([...missing]).toEqual([]);
});
test("routes and game handoff stay on the Butwal site", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/GALLI.*Butwal/);
  await expect(page.getByRole("heading", { name: /Find your way through Butwal/ })).toBeVisible();
  const ride = page.getByRole("link", { name: "Take a ride" });
  await expect(ride).toHaveAttribute("href", "/ride/");
  await page.getByRole("link", { name: "Routes", exact: true }).click();
  await expect(page).toHaveURL(/routes\/$/);
  await expect(page.getByRole("heading", { name: /Take the long way/ })).toBeVisible();
  await page.getByRole("link", { name: "Ride this route" }).first().click();
  await expect(page).toHaveURL(/\/ride\/\?ride=0$/);
  await expect(page.locator("#brand")).toHaveText("GALLI");
  const start = page.locator("#enterRide");
  await expect(start).toBeVisible();
  await start.click();
  await expect(page.locator("#welcome")).not.toBeVisible();
  await expect(page.locator("#name")).not.toBeEmpty();
});
