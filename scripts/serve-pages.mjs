// Local GitHub Pages-style static server: exact files and real 404 responses, no SPA rewrites.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
const root = resolve("dist"),
  base = "/Super-jewellers-web/";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".webp": "image/webp",
  ".glb": "model/gltf-binary",
};
const port = Number(process.env.PORT || 4174);
createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    if (path === "/Super-jewellers-web") {
      res.writeHead(301, { Location: base });
      return res.end();
    }
    if (!path.startsWith(base)) throw new Error("Not found");
    const file = resolve(root, path.slice(base.length) || "index.html");
    if (!file.startsWith(root + sep)) throw new Error("Not found");
    const info = await stat(file);
    if (!info.isFile()) throw new Error("Not found");
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(await readFile(resolve(root, "404.html")));
  }
}).listen(port, "0.0.0.0", () =>
  console.log(`Static Pages test site: http://0.0.0.0:${port}${base}`),
);
