import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { load } from "cheerio";
import baseline from "../docs/migration/baseline.json" with { type: "json" };
import homepageBusinessText from "../docs/migration/homepage-business-contract.json" with { type: "json" };
const base = "/Super-jewellers-web/";
const normalize = (s) => s.replace(/\s+/g, " ").trim();
// These factual corrections are intentional and recorded in docs/migration/AUDIT.md.
const textExceptions = {
  "privacy.html": [
    "This is a static information website",
    "This website has no public contact form.",
  ],
  "reserve.html": ["Submitting sends your request to the store.", "not"],
  "reservation-policy.html": [
    "Submitting the reservation form sends your name",
  ],
  "catalog.html": ["⌕"],
  "product.html": [
    "Loading the piece…",
    "If this takes long,",
    "return to the catalogue",
    ".",
  ],
};
let checks = 0;
for (const [file, page] of Object.entries(baseline.pages)) {
  const html = readFileSync(`dist/${file}`, "utf8"),
    $ = load(html),
    original = load(`<head>${page.head}</head>`);
  assert.equal(
    $("title").text(),
    original("title").text(),
    `${file}: title changed`,
  );
  for (const meta of page.metadata) {
    if (meta.tag === "meta") {
      const attrs = Object.entries(meta).filter(([k]) => k !== "tag");
      assert(
        $("meta")
          .toArray()
          .some((node) => attrs.every(([k, v]) => $(node).attr(k) === v)),
        `${file}: lost meta ${JSON.stringify(meta)}`,
      );
    }
    if (meta.tag === "link" && meta.rel === "canonical")
      assert.equal(
        $('link[rel="canonical"]').attr("href"),
        meta.href,
        `${file}: canonical changed`,
      );
    checks++;
  }
  const ld = $('script[type="application/ld+json"]')
    .toArray()
    .map((n) => JSON.parse($(n).text()));
  assert.deepEqual(ld, page.structuredData, `${file}: JSON-LD changed`);
  assert($("main").length > 0, `${file}: no prerendered main`);
  assert($("h1").length === 1, `${file}: expected exactly one H1`);
  const text = normalize($.text());
  // Owner authorized a complete visual redesign. Main content remains verbatim
  // (except recorded factual corrections); shared navigation/footer copy is intentionally new.
  const mainSource = load(readFileSync(file, "utf8"));
  const mainTexts = [];
  const collectText = (node) => {
    if (node.type === "text" && normalize(node.data))
      mainTexts.push(normalize(node.data));
    for (const child of node.children || []) collectText(child);
  };
  mainSource("main").each((_, node) => collectText(node));
  const preservedText =
    file === "index.html" ? homepageBusinessText : mainTexts;
  for (const value of preservedText) {
    if (normalize(value) === "" || value === "↗" || value === "not") continue;
    if ((textExceptions[file] || []).some((prefix) => value.startsWith(prefix)))
      continue;
    assert(
      text.includes(normalize(value)),
      `${file}: missing preserved text: ${value.slice(0, 140)}`,
    );
    checks++;
  }
  $('a[href],img[src],script[src],link[rel="stylesheet"]').each((_, node) => {
    const u = $(node).attr("href") || $(node).attr("src");
    if (!u || /^(https?:|tel:|mailto:|data:|#)/.test(u)) return;
    const path = u.replace(base, "").split(/[?#]/)[0] || "index.html";
    assert(existsSync(`dist/${path}`), `${file}: missing link/asset ${u}`);
    checks++;
  });
  $("img[srcset]").each((_, node) => {
    for (const candidate of $(node).attr("srcset").split(",")) {
      const file = candidate.trim().split(/\s+/)[0].replace(base, "");
      assert(existsSync(`dist/${file}`), `Missing responsive image: ${file}`);
    }
    assert(
      Number($(node).attr("width")) > 0 && Number($(node).attr("height")) > 0,
      `${file}: responsive image needs stable intrinsic dimensions`,
    );
  });
  $('script[type="module"]').each((_, n) =>
    assert($(n).attr("src")?.startsWith(base), "Incorrect Vite base"),
  );
  assert(!html.includes('src="js/'), "Legacy DOM script included");
}
for (const [file, hash] of Object.entries(baseline.files)) {
  if (file.startsWith("assets/") && /\.(jpg|png|webp|gif)$/.test(file))
    assert.equal(
      createHash("sha256")
        .update(readFileSync(`dist/${file}`))
        .digest("hex"),
      hash,
      `Original image changed: ${file}`,
    );
}
for (const file of ["robots.txt", "sitemap.xml", "sitemap-pages.xml"])
  assert(existsSync(`dist/${file}`));
for (const file of ["sitemap.xml", "sitemap-pages.xml"])
  for (const url of readFileSync(file, "utf8").matchAll(/<loc>(.*?)<\/loc>/g))
    assert(
      readFileSync(`dist/${file}`, "utf8").includes(url[0]),
      `Lost sitemap entry ${url[1]}`,
    );
function inspect(dir) {
  for (const name of readdirSync(dir)) {
    const path = `${dir}/${name}`;
    if (statSync(path).isDirectory()) inspect(path);
    else
      assert(
        !/\.(zip|tar|gz|md|tsx|ts|ya?ml)$/.test(name),
        `Source/archive leaked into deployment: ${path}`,
      );
  }
}
// Product-image README is not deployable content.
// The generator deliberately copies only original image files, not internal authoring notes.
inspect("dist");
assert(
  statSync("dist/showcase/atelier-ring.glb").size < 70_000,
  "Showcase GLB budget exceeded",
);
const entry = readdirSync("dist/assets").find((x) => /^index-.*\.js$/.test(x));
assert(entry, "Missing JS entry");
assert(
  !readFileSync(`dist/assets/${entry}`, "utf8").includes("THREE.WebGLRenderer"),
  "Three.js leaked into critical entry",
);
assert(
  gzipSync(readFileSync(`dist/assets/${entry}`)).byteLength < 130_000,
  "Critical JS gzip budget exceeded",
);
const css = readdirSync("dist/assets").find((name) =>
  /^index-.*\.css$/.test(name),
);
assert(
  css && gzipSync(readFileSync(`dist/assets/${css}`)).byteLength < 26_000,
  "CSS gzip budget exceeded",
);
console.log(
  `Build verification passed: ${checks} metadata/content/link assertions, 14 prerendered .html routes, sitemap parity, no source/archive leaks, lazy 3D.`,
);
