import { expect, test } from "@playwright/test";
import pages from "../src/routes.json" with { type: "json" };
test("every rendered internal page link resolves", async ({ page }) => {
  const missing = new Set<string>();
  for (const path of Object.keys(pages)) {
    await page.goto(path);
    await page.locator("h1").first().waitFor();
    for (const href of await page
      .locator("a[href]")
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).href),
      )) {
      const u = new URL(href);
      if (u.origin === new URL(page.url()).origin && !(u.pathname in pages))
        missing.add(u.pathname);
    }
  }
  expect([...missing]).toEqual([]);
});
test("rider, city, support and official launch handoff", async ({ page }) => {
  await page.goto("/");
  const she = page.getByRole("button", { name: "She rides" });
  await she.click();
  await expect(she).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Support us" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: /Outside Nepal/ }).click();
  await expect(
    dialog.getByRole("link", { name: "Buy Me a Coffee" }),
  ).toHaveAttribute("href", "https://buymeacoffee.com/yatra");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await page.getByRole("button", { name: /Pokhara/ }).click();
  await expect(page).toHaveURL(/pokhara\/$/);
  await page.getByRole("button", { name: "Dusk", exact: true }).click();
  await page.route("https://yatrakathmandu.com/**", (r) =>
    r.fulfill({ contentType: "text/html", body: "Official game handoff" }),
  );
  await page.getByRole("button", { name: "Kick-start" }).click();
  await expect(page).toHaveURL(
    /^https:\/\/yatrakathmandu.com\/pokhara\/\?t=dusk/,
  );
});
