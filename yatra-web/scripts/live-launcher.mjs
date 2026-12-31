import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b
  .contexts()[0]
  .pages()
  .find((p) => p.url().startsWith("https://yatrakathmandu.com"));
console.log(
  await p
    .locator("button:visible")
    .evaluateAll((es) =>
      es
        .map((e) => [
          e.id,
          e.textContent.trim(),
          Object.fromEntries(
            [...e.attributes]
              .filter((a) => a.name.startsWith("data-"))
              .map((a) => [a.name, a.value]),
          ),
        ])
        .slice(-28),
    ),
);
const close = p.getByRole("button", { name: "Close", exact: true }).last();
if (await close.isVisible()) await close.click();
for (const [w, h] of [
  [390, 844],
  [768, 1024],
  [1440, 900],
]) {
  await p.setViewportSize({ width: w, height: h });
  await p.waitForTimeout(400);
  await p.screenshot({ path: "audit/reference/home-" + w + ".png" });
}
const tree = await p.locator("#title").evaluate((root) => {
  function build(n) {
    if (n.nodeType === 3) return n.textContent;
    if (n.nodeType !== 1 || ["SCRIPT", "STYLE", "SVG"].includes(n.tagName))
      return null;
    const attrs = Object.fromEntries(
      [...n.attributes]
        .filter((a) => !a.name.startsWith("on"))
        .map((a) => [a.name, a.value]),
    );
    for (const k of ["src", "href"])
      if (n.hasAttribute(k)) attrs[k] = n[k].replace(location.origin, "");
    return {
      tag: n.localName,
      attrs,
      children: [...n.childNodes].map(build).filter((x) => x !== null),
    };
  }
  return [build(root)];
});
await writeFile("public/content/home.json", JSON.stringify(tree));
await b.close();
