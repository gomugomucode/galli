import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
const origin = "https://yatrakathmandu.com";
const chrome = await chromium.launch({ channel: "chrome" });
const page = await chrome.newPage();
await page.route("**/*", async (route) => {
  const request = route.request();
  if (["script", "media", "websocket"].includes(request.resourceType()))
    return route.abort();
  return route.continue();
});
const sitemap = await (await page.request.get(origin + "/sitemap.xml")).text();
const paths = new Set(
  [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (m) => new URL(m[1]).pathname,
  ),
);
const names = (p) => p.replace(/^\/|\/$/g, "").replaceAll("/", "--") || "home";
const manifest = {};
const assets = new Set();
await mkdir("audit/reference", { recursive: true });
for (const pathname of paths) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const response = await page.goto(origin + pathname, {
    waitUntil: "domcontentloaded",
  });
  if (!response.ok() || new URL(page.url()).pathname !== pathname) continue;
  if (pathname === "/")
    await page
      .locator("#still")
      .evaluate((el) => (el.style.backgroundImage = "url(/tex/open_day.webp)"));
  const snapshot = await page.evaluate(() => {
    const encode = (node) => {
      if (node.nodeType === 3) return node.textContent;
      if (
        node.nodeType !== 1 ||
        [
          "SCRIPT",
          "STYLE",
          "NOSCRIPT",
          "IFRAME",
          "CANVAS",
          "SVG",
          "LINK",
        ].includes(node.tagName)
      )
        return null;
      const attrs = {};
      for (const a of node.attributes)
        if (!a.name.startsWith("on") && !["srcdoc", "nonce"].includes(a.name))
          attrs[a.name] = a.value;
      for (const prop of ["href", "src"])
        if (node.hasAttribute(prop)) attrs[prop] = node[prop];
      return {
        tag: node.localName,
        attrs,
        children: [...node.childNodes].map(encode).filter((x) => x !== null),
      };
    };
    return {
      title: document.title,
      description:
        document.querySelector("meta[name=description]")?.content ||
        document.title,
      tree: [
        ...(["/", "/pokhara/"].includes(location.pathname)
          ? document.querySelectorAll("#title")
          : document.body.childNodes),
      ]
        .map(encode)
        .filter((x) => x !== null),
      css: [...document.styleSheets]
        .flatMap((s) => {
          try {
            return [...s.cssRules].map((r) => r.cssText);
          } catch {
            return [];
          }
        })
        .join("\n"),
      links: [...document.links].map((a) => a.href),
      media: [...document.images].map((i) => i.currentSrc || i.src),
      controls: [
        ...document.querySelectorAll("button,input,textarea,select,summary"),
      ]
        .slice(0, 40)
        .map((e) => [e.id, e.textContent.trim().slice(0, 50)]),
    };
  });
  for (const href of snapshot.links) {
    const u = new URL(href);
    if (u.origin === origin && /\/$|\.html$/.test(u.pathname) && !u.search)
      paths.add(u.pathname);
  }
  for (const src of snapshot.media)
    if (src.startsWith(origin + "/")) assets.add(src);
  const slug = names(pathname);
  manifest[pathname] = {
    slug,
    title: snapshot.title,
    description: snapshot.description,
  };
  console.log(pathname, JSON.stringify(snapshot.controls).slice(0, 1200));
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(450);
    await page
      .screenshot({
        path: "audit/reference/" + slug + "-" + width + ".png",
        timeout: 12000,
      })
      .catch((e) => console.warn(e.message));
  }
  await writeFile(
    "public/content/" + slug + ".json",
    JSON.stringify(snapshot.tree).replaceAll(origin + "/", "/"),
  );
  await writeFile("public/content/" + slug + ".css", snapshot.css);
}
await writeFile("src/routes.json", JSON.stringify(manifest, null, 2));
await writeFile("public/sitemap.xml", sitemap);
for (const name of [
  "tex/open_day.webp",
  "tex/open_gold.webp",
  "tex/open_dusk.webp",
  "tex/view_first.webp",
  "tex/view_chase.webp",
  "tex/title/time_day.webp",
  "tex/title/time_gold.webp",
  "tex/title/time_dusk.webp",
])
  assets.add(origin + "/" + name);
for (const url of assets) {
  const p = new URL(url).pathname;
  if (!/\.(webp|png|jpe?g|avif|svg)$/i.test(p)) continue;
  const r = await page.request.get(url);
  if (!r.ok()) continue;
  await mkdir(path.dirname("public" + p), { recursive: true });
  await writeFile("public" + p, await r.body());
}
await chrome.close();
