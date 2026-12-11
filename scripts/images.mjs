// Preserve original bytes. Responsive derivatives are build output only.
import { mkdir, readdir, writeFile, stat } from "node:fs/promises";
import { extname, join } from "node:path";
import sharp from "sharp";
const manifest = {};
async function walk(dir) {
  for (const entry of await readdir(dir)) {
    const path = join(dir, entry);
    if ((await stat(path)).isDirectory()) {
      await walk(path);
      continue;
    }
    if (!/\.(jpe?g|png)$/i.test(path)) continue;
    const metadata = await sharp(path).metadata();
    const width = metadata.width,
      height = metadata.height;
    if (!width || !height) continue;
    const stem = path
      .replace(/^assets\//, "")
      .replaceAll("/", "-")
      .slice(0, -extname(path).length);
    const sizes = [
      ...new Set([480, 960, 1440].map((w) => Math.min(w, width))),
    ].sort((a, b) => a - b);
    const sources = [];
    for (const size of sizes) {
      const output = `assets/optimized/${stem}-${size}.webp`;
      await mkdir("app/public/assets/optimized", { recursive: true });
      const result = await sharp(path)
        .rotate()
        .resize({ width: size, withoutEnlargement: true })
        .webp({ quality: 80, effort: 5 })
        .toFile(`app/public/${output}`);
      sources.push({ src: output, width: result.width, bytes: result.size });
    }
    manifest[path] = { width, height, sources };
  }
}
await walk("assets");
await writeFile(
  "app/src/generated/images.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
const bytes = Object.values(manifest).reduce(
  (n, image) => n + image.sources.reduce((n, s) => n + s.bytes, 0),
  0,
);
console.log(
  `Generated WebP derivatives for ${Object.keys(manifest).length} preserved/approved images (${bytes} bytes total); original JPEG/PNG bytes unchanged.`,
);
