import { preview } from "vite";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";
import { launch } from "chrome-launcher";
import { readFile, writeFile } from "node:fs/promises";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4186, strictPort: true },
});
const base = "http://127.0.0.1:4186";
const routes = JSON.parse(await readFile("src/routes.json", "utf8"));
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
const visual = [],
  errors = new Set(),
  broken = new Set();
page.on("console", (m) => {
  if (m.type() === "error") errors.add(m.text());
});
for (const [path, { slug }] of Object.entries(routes)) {
  await page.goto(base + path);
  await page.locator("h1").first().waitFor();
  for (const src of await page
    .locator("img")
    .evaluateAll((images) =>
      images
        .filter((i) => i.complete && !i.naturalWidth)
        .map((i) => i.currentSrc),
    ))
    broken.add(src);
  for (const w of [390, 768, 1440]) {
    const [ref, local] = await Promise.all(
      ["reference", "local"].map(async (dir) =>
        (
          await readFile("audit/" + dir + "/" + slug + "-" + w + ".png")
        ).toString("base64"),
      ),
    );
    const score = await page.evaluate(
      async ([ref, local]) => {
        const pixels = async (data) => {
          const img = new Image();
          img.src = "data:image/png;base64," + data;
          await img.decode();
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, img.width, img.height).data;
        };
        const [a, b] = await Promise.all([pixels(ref), pixels(local)]);
        let changes = 0;
        for (let i = 0; i < a.length; i += 4)
          if (
            Math.max(...[0, 1, 2].map((c) => Math.abs(a[i + c] - b[i + c]))) >
            25
          )
            changes++;
        return +((400 * changes) / a.length).toFixed(2);
      },
      [ref, local],
    );
    visual.push({ path, width: w, changedPercent: score });
  }
}
await browser.close();
await writeFile(
  "audit/comparison.json",
  JSON.stringify({ visual, errors: [...errors], broken: [...broken] }, null, 2),
);
const chrome = await launch({
  chromeFlags: ["--headless=new", "--no-first-run"],
  chromePath: process.env.CHROME_PATH,
});
try {
  const scores = {};
  for (const p of [
    "/",
    "/places/",
    "/places/asan/",
    "/contact/",
    "/my-street/",
  ]) {
    const result = await lighthouse(base + p, {
      port: chrome.port,
      logLevel: "error",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    });
    scores[p] = Object.fromEntries(
      Object.entries(result.lhr.categories).map(([key, value]) => [
        key,
        Math.round(value.score * 100),
      ]),
    );
    console.log(p, scores[p]);
    await writeFile("audit/lighthouse.json", JSON.stringify(scores, null, 2));
  }
} finally {
  await chrome.kill();
  await server.close();
}

