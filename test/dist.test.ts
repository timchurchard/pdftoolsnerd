import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

// The "air-gapped" promise: once built, the site fetches nothing from anywhere else. The pdf.js worker, fonts, character
// maps and WebAssembly decoders are all files in dist/, so it works on an intranet with no internet at all.
// This reads the built files, so it only runs after `pnpm build` (CI builds first; `pnpm test` before a build skips it).
const DIST = join(__dirname, "..", "dist");
const built = existsSync(join(DIST, "index.html"));

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
}

const origin = (url: string, page: string) => {
  try {
    return new URL(url, page).origin;
  } catch {
    return "invalid";
  }
};

describe.skipIf(!built)("the built site loads nothing from another origin", () => {
  const files = built ? walk(DIST) : [];
  const html = files.filter((f) => f.endsWith(".html"));
  const scripts = files.filter((f) => /\.(m?js|css)$/.test(f) && !f.includes(join("dist", "pdfjs", "wasm") + "/"));
  const homeHtml = built ? readFileSync(join(DIST, "index.html"), "utf8") : "";
  // A build made with an analytics token loads Cloudflare's beacon on purpose; the default build must not.
  const hasBeacon = homeHtml.includes("static.cloudflareinsights.com");

  it("finds the pages", () => {
    expect(html.length).toBeGreaterThanOrEqual(28);
  });

  it("every HTML page loads scripts, styles, images, frames and media only from its own origin", () => {
    const tag = /<(script|link|img|iframe|embed|object|video|audio|source|track|input)\b[^>]*>/gi;
    for (const file of html) {
      const text = readFileSync(file, "utf8");
      const page = `https://page.invalid/${relative(DIST, file)}`;
      for (const m of text.matchAll(tag)) {
        const el = m[0];
        const name = m[1]!.toLowerCase();
        // <link> only loads something for these relations; canonical, alternate and so on are just metadata.
        if (name === "link" && !/\brel=["']?(?:stylesheet|preload|modulepreload|prefetch|preconnect|dns-prefetch|icon|apple-touch-icon|manifest)/i.test(el)) continue;
        const url = /\b(?:src|href|data)=["']?([^"'\s>]+)/i.exec(el)?.[1];
        if (!url || url.startsWith("data:") || url.startsWith("blob:")) continue;
        if (hasBeacon && /static\.cloudflareinsights\.com/.test(url)) continue;
        expect(origin(url, page), `${name} in ${relative(DIST, file)}: ${url}`).toBe(new URL(page).origin);
      }
    }
  });

  it("no script or stylesheet reaches out to another host", () => {
    const loading = [
      /\bfetch\(\s*["'`]https?:/,
      /\bimport\(\s*["'`]https?:/,
      /\bimportScripts\(\s*["'`]https?:/,
      /\bnew\s+(?:Shared)?Worker\(\s*["'`]https?:/,
      /\bnew\s+WebSocket\(\s*["'`]wss?:/,
      /\.src\s*=\s*["'`]https?:/,
      /@import\s+(?:url\()?["']?https?:/,
      /url\(\s*["']?https?:/,
    ];
    expect(scripts.length).toBeGreaterThan(10);
    for (const file of scripts) {
      const text = readFileSync(file, "utf8");
      for (const re of loading) expect(text.match(re), `${re} in ${relative(DIST, file)}`).toBeNull();
    }
  });

  it("the pdf.js worker, fonts, character maps and decoders are all files in the build", () => {
    for (const dir of ["pdfjs/standard_fonts", "pdfjs/cmaps", "pdfjs/wasm"]) {
      expect(existsSync(join(DIST, dir)), dir).toBe(true);
      expect(readdirSync(join(DIST, dir)).length, dir).toBeGreaterThan(3);
    }
    expect(files.some((f) => /pdf\.worker\.min\..*\.mjs$/.test(f))).toBe(true);
  });

  it.skipIf(hasBeacon)("a default build mentions no analytics host anywhere in its pages or headers", () => {
    for (const file of [...html, join(DIST, "_headers")]) expect(readFileSync(file, "utf8"), relative(DIST, file)).not.toMatch(/static\.cloudflareinsights|https:\/\/cloudflareinsights/);
  });
});
