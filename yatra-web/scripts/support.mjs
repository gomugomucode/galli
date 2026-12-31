import { chromium } from "@playwright/test";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages()[0];
await p.locator("#sup0").click();
await p.locator("[data-to=coffee]:visible").click();
console.log(
  await p
    .locator("a:visible")
    .evaluateAll((a) => a.map((e) => [e.textContent.trim(), e.href]).slice(-4)),
);
console.log((await p.locator("body").innerText()).slice(-450));
await p.getByRole("button", { name: "Close", exact: true }).last().click();
await b.close();
