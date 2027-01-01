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

test("mouse hover without clicking rotates, recenters and accepts touch", async ({page}) => {
  test.setTimeout(60000);
  await page.goto("/ride/");
  await page.click("#startPlace");
  const center = page.locator("#centerView");
  await page.mouse.move(500, 330);
  await page.keyboard.press("Home");
  await expect(center).toBeHidden();
  await page.mouse.move(800, 400, {steps: 5});

  await expect(center).toBeVisible();
  await page.keyboard.press("Home");
  await expect(center).toBeHidden();
  await expect(page.locator("#view,#horn,#sound")).toHaveCount(0);
  await page.keyboard.press("c");
  await page.keyboard.down("l");
  await expect(center).toBeVisible();
  await page.keyboard.up("l");
  await center.click();
  await expect(center).toBeHidden();
  await page.setViewportSize({width:390,height:844});
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setTouchEmulationEnabled",{enabled:true});
  for (const type of ["touchStart","touchMove","touchEnd"] as const) {
    await client.send("Input.dispatchTouchEvent", {type,touchPoints:type==="touchEnd"?[]:[{x:type==="touchStart"?120:270,y:460}]});
  }
  await expect(center).toBeVisible();
  await center.click();
  await expect(center).toBeHidden();
});

test("hard braking overrides throttle and releases cleanly", async ({page}) => {
  test.setTimeout(60000);
  await page.goto("/ride/");
  await page.click("#startPlace");
  const speed = page.locator("#speed");
  await page.keyboard.down("w");
  await expect.poll(async () => Number(await speed.textContent())).toBeGreaterThan(12);
  await page.keyboard.down("Space");
  await expect(speed).toHaveText("0", {timeout:3500});
  await page.keyboard.up("Space");
  await expect.poll(async () => Number(await speed.textContent())).toBeGreaterThan(5);
  await page.keyboard.up("w");
  await page.keyboard.down("s");
  await expect(speed).toHaveText("0");
  await page.keyboard.up("s");
});

test("upper screen free look and ride controls", async ({page}) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.setViewportSize({width: 1024,height: 720});
  await page.goto("/ride/");
  await page.click("#startPlace");
  await page.mouse.move(340, 32);
  await page.keyboard.press("Home");
  await page.mouse.move(490, 24, {steps: 5});
  await expect(page.locator("#centerView")).toBeVisible();
  await page.click("#centerView");
  await page.click("#extras summary");
  await page.click("#walk16");
  await expect(page.locator("#gas")).toHaveText("W Walk");
  await page.click("#walk16");
  await expect(page.locator("#gas")).toHaveText("W Ride");
  await page.click("#storyBtn");
  await page.click("#bookClose");
  await page.click("#tour16");
  await expect(page.locator("#walk16")).toContainText("Return");
  await page.click("#walk16");
  await page.click("#extras summary");
  await page.click("#pause");
  await page.click("#enterRide");
  await page.click("#cruise");
  await expect(page.locator("#cruise")).toHaveText("Stop cruise");
  await page.click("#cruise");
  await expect(page.locator("#cruise")).toHaveText("Cruise");
  await page.click("#nav");
  for (const id of ["plusAtlas","minusAtlas","locateAtlas","fitAtlas","closeAtlas"]) await page.click("#"+id);
  expect(errors).toEqual([]);
});

test("dismount, walk, run, return to the parked bike and ride again", async ({page}) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const clothing = page.waitForResponse(r => r.url().includes("/ride/people.glb"));
  page.on("console", msg => {
    if (msg.text().includes("Using basic clothing")) errors.push(msg.text());
  });
  await page.goto("/ride/");
  expect((await clothing).ok()).toBeTruthy();
  await page.click("#startPlace");
  const key = page.keyboard;
  await key.press("e");
  await expect(page.locator("#tip")).toHaveText(/Getting off/);
  await expect(page.locator("#meter")).toContainText("Get back on");
  await page.mouse.move(550,350);
  await key.press("Home");
  await expect(page.locator("#centerView")).toBeHidden();
  await page.mouse.wheel(0,-620);
  await expect(page.locator("#centerView")).toBeVisible();
  await key.press("Home");
  await expect(page.locator("#centerView")).toBeHidden();
  await key.down("w");
  await expect(page.locator("#speed")).toHaveText(/[56]/);
  await key.down("Shift");
  await expect(page.locator("#speed")).toHaveText("15");
  await expect(page.locator("#meter")).toContainText("Vehicle");
  await key.up("w");
  await key.up("Shift");
  await expect(page.locator("#speed")).toHaveText("0");
  await key.press("e");
  await expect(page.locator("#meter")).toContainText("Move closer");
  await key.down("s");
  await expect(page.locator("#meter")).toContainText("Get back on",{timeout:15000});
  await key.up("s");
  await key.press("e");
  await expect(page.locator("#tip")).toContainText("Getting on");
  await expect(page.locator("#gas")).toHaveText("W Ride");
  await key.down("w");
  await expect(page.locator("#name")).toContainText(/[1-9]\d* m explored/);
  await key.up("w");
  expect(errors).toEqual([]);
});
