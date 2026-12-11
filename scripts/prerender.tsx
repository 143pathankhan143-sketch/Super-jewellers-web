import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { load } from "cheerio";
import { App } from "../app/src/App";
import { pages } from "../app/src/generated/Pages";
import baseline from "../docs/migration/baseline.json";
const base = "/Super-jewellers-web/";
const built = load(readFileSync("dist/index.html", "utf8"));
const resources = built(
  'script[type="module"],link[rel="stylesheet"],link[rel="modulepreload"]',
)
  .toArray()
  .map((n) => built.html(n))
  .join("\n");
for (const { file, bodyClass } of pages) {
  const original = baseline.pages[file as keyof typeof baseline.pages];
  const head = load(`<head>${original.head}</head>`);
  head('link[rel="stylesheet"]').remove();
  const html = renderToString(
    <StaticRouter basename={base} location={`${base}${file}`}>
      <App />
    </StaticRouter>,
  );
  writeFileSync(
    `dist/${file}`,
    `<!doctype html>\n<html lang="en"><head>${head("head").html()}\n${resources}</head><body class="${bodyClass}"><div id="root">${html}</div></body></html>\n`,
  );
}
// GitHub Pages serves this file for missing paths. Keep stylesheet/module resources absolute.
const missing = renderToString(
  <StaticRouter basename={base} location={`${base}404.html`}>
    <App />
  </StaticRouter>,
);
writeFileSync(
  "dist/404.html",
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><base href="${base}"><title>Page not found — Super Jewellers Latur</title>${resources}</head><body class="storefront"><div id="root">${missing}</div></body></html>`,
);
// Preserve both sitemap paths and existing entries, then add original public routes.
for (const filename of ["sitemap.xml", "sitemap-pages.xml"]) {
  let sitemap = readFileSync(filename, "utf8");
  for (const { file } of pages) {
    if (file === "index.html" || file === "product.html") continue; // Query-only product detail; no live inventory to index.
    const url = `https://143pathankhan143-sketch.github.io${base}${file}`;
    if (!sitemap.includes(`<loc>${url}</loc>`))
      sitemap = sitemap.replace(
        "</urlset>",
        `  <url><loc>${url}</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>\n</urlset>`,
      );
  }
  writeFileSync(`dist/${filename}`, sitemap);
}
// Original robots directives and URLs retained; remove the now-inaccurate comment only.
writeFileSync(
  "dist/robots.txt",
  readFileSync("robots.txt", "utf8").replace(
    "# No admin area or backend files exist in this project.",
    "# No backend or customer accounts. Static React storefront.",
  ),
);
if (!existsSync("dist/showcase/atelier-ring.glb"))
  throw new Error("Missing decorative model");
console.log(
  `Prerendered ${pages.length} original pages + 404; preserved original head metadata and both sitemap paths.`,
);
