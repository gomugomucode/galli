import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
const { Content } = await vite.ssrLoadModule("/src/Content.tsx");
const screens = {};
for (const [slug, component] of Object.entries({
  home: "Launcher",
  pokhara: "Launcher",
  contact: "Contact",
  "my-street": "Street",
})) {
  screens[slug] = (
    await vite.ssrLoadModule("/src/" + component + ".tsx")
  ).default;
}
const index = await readFile("dist/index.html", "utf8"),
  routes = JSON.parse(await readFile("src/routes.json", "utf8"));
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const origin = process.env.SITE_ORIGIN || "https://yatrakathmandu.com";
for (const [url, meta] of Object.entries(routes)) {
  const file = "dist" + url + (url.endsWith("/") ? "index.html" : "");
  const preload = ["home", "pokhara"].includes(meta.slug)
    ? '<link rel="preload" as="image" href="/places/img/basantapur-durbar-square-game.webp">'
    : "";
  const tags =
    preload +
    '<link rel="canonical" href="' +
    escape(origin + url) +
    '"><link data-page rel="stylesheet" href="/content/' +
    meta.slug +
    '.css"><meta property="og:url" content="' +
    escape(origin + url) +
    '"><script type="application/ld+json">' +
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: meta.title,
      description: meta.description,
      url: origin + url,
    }).replaceAll("<", "\\u003c") +
    "</script>";
  const nodes = JSON.parse(
    await readFile("public/content/" + meta.slug + ".json", "utf8"),
  );
  const initial = renderToString(
    createElement(screens[meta.slug] || Content, { nodes, path: url }),
  );
  const html = index
    .replace(
      '<div id="root"></div>',
      () => '<div id="root"><div inert>' + initial + "</div></div>",
    )
    .replace(/<title>.*?<\/title>/, "<title>" + escape(meta.title) + "</title>")
    .replace(
      /(<meta (?:name="description"|property="og:description") content=")[^"]*/g,
      "$1" + escape(meta.description),
    )
    .replace(
      /(<meta property="og:title" content=")[^"]*/,
      "$1" + escape(meta.title),
    )
    .replace("</head>", tags + "</head>");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}
await writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    Object.keys(routes)
      .map((p) => "<url><loc>" + origin + p + "</loc></url>")
      .join("") +
    "</urlset>",
);
await writeFile(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n",
);

await vite.close();
