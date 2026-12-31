import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  for (const slug of ["asan", "dharahara", "basantapur-durbar-square", "patan-durbar-square", "boudhanath", "kirtipur", "swayambhunath"]) {
    const base = "public/places/img/" + slug + "-game";
    const source = await readFile(base + ".webp", "base64");
    const preview = await page.evaluate(async (data) => {
      const img = new Image();
      img.src = "data:image/webp;base64," + data;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = Math.round(img.height * canvas.width / img.width);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/webp", 0.82).split(",")[1];
    }, source);
    await writeFile(base + "-preview.webp", Buffer.from(preview, "base64"));
  }
} finally {
  await browser.close();
}
