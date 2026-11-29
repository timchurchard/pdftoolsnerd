import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

// The site's whole pitch is "your files never leave your device", so it is enforced, not just claimed:
// no app code may open a network connection of any kind. The CSP built in deploy/headers.mjs blocks it in
// the browser too; this test fails the build if anyone writes the call in the first place.
//
// Rule: none of the patterns below may appear in any source file, except where ALLOWED says so, with the
// reason. Adding an entry to ALLOWED is a privacy decision: say why in the comment, and say it in the pull request.
const PATTERNS: { name: string; regex: RegExp }[] = [
  { name: "fetch()", regex: /\bfetch\s*\(/ },
  { name: "WebSocket", regex: /new\s+WebSocket/ },
  { name: "XMLHttpRequest", regex: /XMLHttpRequest/ },
  { name: "sendBeacon", regex: /navigator\s*\.\s*sendBeacon/ },
  { name: "EventSource", regex: /new\s+EventSource/ },
  { name: "import() of a URL", regex: /import\s*\(\s*["']https?:/ },
  { name: "form with an action", regex: /<form\b[^>]*\baction\s*=/i },
  { name: "form submit()", regex: /\.submit\s*\(\s*\)/ },
  { name: "src/href pointing at another site", regex: /\b(?:src|href)\s*=\s*["'`]\s*(?:https?:)?\/\//i },
  { name: "importScripts()", regex: /\bimportScripts\s*\(/ },
  { name: "new Worker() of a URL", regex: /new\s+(?:Shared)?Worker\s*\(\s*["'`]https?:/ },
];

const ALLOWED: { file: string; pattern: string; reason: string }[] = [
  {
    file: "src/shared/ToolLayout.astro",
    pattern: "src/href pointing at another site",
    reason:
      "The opt-in Cloudflare Web Analytics beacon, only written into the page when the build has a PUBLIC_CF_BEACON_TOKEN. " +
      "test/headers.test.ts checks that the default build has no such host in its CSP, and e2e checks the default build contacts nobody.",
  },
];

const ROOT = join(__dirname, "..");
const SRC = join(ROOT, "src");

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : /\.(ts|astro|mjs|js)$/.test(entry.name) ? [path] : [];
  });
}

// The wording in src/core/content is prose that talks about these APIs ("no fetch or XMLHttpRequest"), so it is
// checked separately below. Test files are not shipped.
const isContent = (f: string) => relative(SRC, f).startsWith(join("core", "content"));
const isTest = (f: string) => f.endsWith(".test.ts");
const code = files(SRC).filter((f) => !isContent(f) && !isTest(f));

describe("no tool code talks to the network", () => {
  it("finds the source files", () => {
    expect(code.length).toBeGreaterThan(30);
  });

  for (const file of code) {
    const rel = relative(ROOT, file);
    it(`${rel} sends nothing anywhere`, () => {
      const source = readFileSync(file, "utf8");
      for (const { name, regex } of PATTERNS) {
        const allowed = ALLOWED.some((a) => a.file === rel && a.pattern === name);
        if (allowed) continue;
        expect(source.match(regex), `${name} (${regex}) in ${rel}`).toBeNull();
      }
    });
  }

  it("every allowlist entry is still needed", () => {
    for (const a of ALLOWED) {
      const source = readFileSync(join(ROOT, a.file), "utf8");
      const { regex } = PATTERNS.find((p) => p.name === a.pattern)!;
      expect(source.match(regex), `${a.file} no longer uses ${a.pattern}: remove it from ALLOWED`).not.toBeNull();
    }
  });

  it("the wording can't smuggle in a script, form, frame or remote image", () => {
    const text = readFileSync(join(SRC, "core", "content", "en.ts"), "utf8");
    for (const regex of [/<script/i, /<form/i, /<iframe/i, /<img[^>]+src=["']?https?:/i, /<link[^>]+href=["']?https?:/i, /<object/i, /<embed/i]) {
      expect(text.match(regex), `${regex} in the content wording`).toBeNull();
    }
  });

  it("the page's own code never mentions a third-party host (the beacon excepted)", () => {
    const hosts = /https?:\/\/(?=[a-z0-9])(?!(?:www\.)?(?:pdftoolsnerd\.com|github\.com\/timchurchard|creativecommons\.org|opensource\.org|www\.cloudflare\.com|static\.cloudflareinsights\.com|schema\.org|www\.w3\.org))/i;
    for (const file of code) {
      const hit = readFileSync(file, "utf8").match(hosts);
      expect(hit, `${relative(ROOT, file)} mentions ${hit?.[0]}`).toBeNull();
    }
  });
});
