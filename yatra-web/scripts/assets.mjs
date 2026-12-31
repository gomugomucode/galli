import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
const base = "https://yatrakathmandu.com";
const routes = JSON.parse(await readFile("src/routes.json", "utf8"));
const assets = new Set([
  "/" + "tex/open_day.webp",
  "/tex/open_gold.webp",
  "/tex/open_dusk.webp",
]);
for (const [route, { slug }] of Object.entries(routes)) {
  const file = "public/content/" + slug;
  const tree = JSON.parse(await readFile(file + ".json", "utf8"));
  function collect(n) {
    if (typeof n === "string") return;
    if (n.tag === "img") {
      for (const u of [
        n.attrs.src,
        ...(n.attrs.srcset || "").split(",").map((s) => s.trim().split(" ")[0]),
      ].filter(Boolean)) {
        const url = new URL(u, base + route);
        if (url.origin === base) assets.add(url.pathname);
      }
    }
    n.children.forEach(collect);
  }
  tree.forEach(collect);
  let css = await readFile(file + ".css", "utf8");
  css = css.replace(/url\("([^"]+)"\)/g, (m, u) => {
    if (u.startsWith("data:")) return m;
    const url = new URL(u, base + route);
    if (url.origin !== base) return m;
    assets.add(url.pathname);
    return 'url("' + url.pathname + '")';
  });
  await writeFile(file + ".css", css);
}
for (const p of assets) {
  const r = await fetch(base + p);
  if (!r.ok) continue;
  await mkdir(path.dirname("public" + p), { recursive: true });
  await writeFile("public" + p, Buffer.from(await r.arrayBuffer()));
}
console.log("Processed", assets.size, "website assets");
