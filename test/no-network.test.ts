import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The site's whole pitch is "your files never leave your device", so it is enforced, not just claimed:
// no app code may open a network connection of any kind. The CSP in public/_headers blocks it at the
// browser too; this test fails the build if anyone writes the call in the first place.
const PATTERNS: RegExp[] = [
  /\bfetch\s*\(/,
  /new\s+WebSocket/,
  /XMLHttpRequest/,
  /navigator\s*\.\s*sendBeacon/,
  /new\s+EventSource/,
  /import\s*\(\s*["']https?:/,
];

const ROOT = join(__dirname, "..", "src");

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : entry.name.endsWith(".ts") || entry.name.endsWith(".astro") ? [path] : [];
  });
}

describe("no tool code talks to the network", () => {
  const all = files(ROOT);

  it("finds the source files", () => {
    expect(all.length).toBeGreaterThan(10);
  });

  for (const file of all) {
    it(`${file.slice(ROOT.length)} sends nothing anywhere`, () => {
      const source = readFileSync(file, "utf8");
      for (const pattern of PATTERNS) {
        expect(source.match(pattern), `${pattern} in ${file}`).toBeNull();
      }
    });
  }
});
