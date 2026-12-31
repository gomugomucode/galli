import { chromium } from "@playwright/test";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b
  .contexts()[0]
  .pages()
  .find((p) => new URL(p.url()).hostname === "yatrakathmandu.com");
if (await p.locator("#sup0").isVisible()) {
  await p.locator("#sup0").click({ timeout: 4000 });
  console.log((await p.locator("body").innerText()).slice(0, 1550));
  console.log(
    await p
      .locator("a:visible")
      .evaluateAll((els) =>
        els.map((e) => [e.textContent, e.href]).slice(0, 15),
      ),
  );
}
await b.close();
