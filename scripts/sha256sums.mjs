// Prints a SHA256SUMS list for every file in a folder (default dist/), sorted, in the format `sha256sum -c` reads.
//   node scripts/sha256sums.mjs [dir] > SHA256SUMS
// Anyone can build the same commit and compare: `diff <(node scripts/sha256sums.mjs dist) SHA256SUMS`.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const dir = process.argv[2] ?? "dist";
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const rows = walk(dir)
  .map((f) => [relative(dir, f).split("\\").join("/"), createHash("sha256").update(readFileSync(f)).digest("hex")])
  .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
for (const [name, hash] of rows) console.log(`${hash}  ${name}`);
