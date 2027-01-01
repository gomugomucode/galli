import { expect, test } from "@playwright/test";

test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader"] } });
test("Tinau crossings, fort and temple have routes and playable starts", async ({page}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => {
    if (r.url().includes("/ride/") && r.status() >= 400) errors.push(r.url());
  });
  await page.goto("/ride/");
  await page.click("#startPlace");
  for (const name of ["Tinau Bridge", "Tinau Bridge North", "Jitgadhi Fort", "Siddhababa Temple"]) {
    await page.click("#nav");
    await page.fill("#findPlace", name);
    await page.locator("#nearby").selectOption({index:0});
    await page.click("#guideTo");
    await expect(page.locator("#routeHint")).toContainText(name);
    await page.click("#nav");
    await page.selectOption("#stops3d",{label:name});
    await expect(page.locator("#south")).toHaveText(name);
    await page.click("#cruise");
    await expect(page.locator("#name")).toHaveText(/[1-9]\d* m explored/);
    await page.click("#nav");
    await page.selectOption("#stops3d",{label:"Traffic Chowk"});
  }
  expect(errors).toEqual([]);
});
test("Butwal map search, directions and mobile free ride", async ({page}) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.setViewportSize({width:375,height:812});
  await page.goto("/ride/");
  await page.locator("#startPlace").click({timeout:25000});
  await expect(page.locator("#south")).toHaveText("Traffic Chowk");
  await page.locator("#nav").click();
  await page.fill("#findPlace","missing-place");
  await expect(page.locator("#guideTo")).toBeDisabled();
  await page.fill("#findPlace","मिलन");
  await page.click("#guideTo");
  await expect(page.locator("#routeHint")).toHaveText(/Milanchowk · 1\d{3} m/);
  await page.click("#endGuide");
  await page.click("#garage");
  await page.selectOption("#jacketPick",{index:1});
  await page.click("#apply");
  await page.click("#nav");
  await page.fill("#findPlace","दुर्गा");
  await page.click("#jumpTo");
  await expect(page.locator("#south")).toHaveText("Durga Temple");
  expect(errors).toEqual([]);
});
test("start a 3D ride and change landmarks from the map", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/ride/");
  await expect(page.locator("#startPlace")).toBeVisible({ timeout: 18000 });
  await page.locator("#destination").selectOption({ label: "Kalika Cinema Hall" });
  await page.locator("#withAudio").uncheck();
  await page.locator("#startPlace").click();
  await expect(page.locator("#gl")).toBeVisible();
  await expect(page.locator("#south")).toHaveText("Kalika Cinema Hall");
  await page.keyboard.down("w");
  await expect(page.locator("#name")).toHaveText(/[1-9]\d* m explored/);
  await page.keyboard.up("w");
  await page.locator("#nav").click();
  await page.locator("#stops3d").selectOption({ label: "Shree Kanti Secondary School" });
  await expect(page.locator("#south")).toHaveText("Shree Kanti Secondary School");
  await page.locator("#explore").click();
  await expect(page.locator("#north")).toHaveText("Traffic Chowk");
  expect(errors).toEqual([]);
});
