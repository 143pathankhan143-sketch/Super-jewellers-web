import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import baseline from "../docs/migration/baseline.json" with { type: "json" };
const intentionalChanges = new Set([
  "README.md",
  ".github/workflows/pages.yml",
]);
for (const [file, hash] of Object.entries(baseline.files)) {
  if (intentionalChanges.has(file)) continue;
  assert(existsSync(file), `Original deleted: ${file}`);
  assert.equal(
    createHash("sha256").update(readFileSync(file)).digest("hex"),
    hash,
    `Original changed before migration approval: ${file}`,
  );
}
assert.equal(
  createHash("sha256")
    .update(readFileSync("backups/original-7f8415d.tar.gz"))
    .digest("hex"),
  "b130ed875efd8b4e0f77a06d7b8c7868942c289faeea9a7bb0f98707d811f1a9",
  "Backup changed",
);
console.log(
  "Original pages, CSS, JavaScript, assets, robots/sitemaps and backup all match the baseline.",
);
