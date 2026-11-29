import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, headerRules, renderAll } from "../deploy/headers.mjs";

// The headers are the browser-side half of "your files never leave your device". These tests pin down what the
// default build promises, and that Cloudflare, nginx and Caddy are all given the same policy.
const csp = (options?: { beacon?: boolean }): string => contentSecurityPolicy(options);
const directive = (policy: string, name: string) => policy.split("; ").find((d) => d.startsWith(`${name} `));

describe("Content-Security-Policy, default build", () => {
  const policy = csp();
  it("has no third-party host in it at all", () => {
    expect(policy).not.toMatch(/https?:/);
    expect(policy).not.toMatch(/cloudflare/i);
  });
  it("can only connect to its own origin", () => {
    expect(directive(policy, "connect-src")).toBe("connect-src 'self'");
  });
  it("blocks frames, plugins, form posts and <base> tricks", () => {
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("form-action 'none'");
    expect(policy).toContain("base-uri 'none'");
  });
  it("allows WebAssembly but not eval of text", () => {
    expect(policy).toContain("'wasm-unsafe-eval'");
    expect(policy).not.toContain("'unsafe-eval'");
  });
});

describe("Content-Security-Policy, build with an analytics token", () => {
  const policy = csp({ beacon: true });
  it("adds exactly the two Cloudflare hosts and nothing else", () => {
    expect(policy.match(/https?:\/\/[^\s;]+/g)?.sort()).toEqual(["https://cloudflareinsights.com", "https://static.cloudflareinsights.com"]);
    expect(directive(policy, "connect-src")).toBe("connect-src 'self' https://cloudflareinsights.com");
  });
});

describe("one source, three hosts", () => {
  const files = renderAll() as Record<string, string>;
  const policy = csp();
  it("writes a config file for each host", () => {
    expect(Object.keys(files).sort()).toEqual(["Caddyfile.headers", "_headers", "apache-headers.conf", "nginx-headers.conf"]);
  });
  it("puts the same CSP in every one", () => {
    for (const [name, text] of Object.entries(files)) expect(text, name).toContain(policy);
  });
  it("makes the content-hashed files immutable on every host (the offline promise needs it)", () => {
    for (const [name, text] of Object.entries(files)) {
      expect(text, name).toContain("/_astro/");
      expect(text, name).toContain("public, max-age=31536000, immutable");
    }
  });
  it("keeps the fixed-name pdf.js files to one day", () => {
    for (const [name, text] of Object.entries(files)) expect(text, name).toContain("public, max-age=86400");
  });
  it("repeats the security headers in each nginx location, which would otherwise drop them", () => {
    const nginx = files["nginx-headers.conf"]!;
    const locations = nginx.split(/\n\s*location /).slice(1);
    expect(locations.length).toBe(2);
    for (const block of locations) expect(block).toContain("Content-Security-Policy");
  });
  it("lists the same headers the rules define", () => {
    const names = headerRules().flatMap((r: { headers: Record<string, string> }) => Object.keys(r.headers));
    for (const n of new Set(names)) for (const [file, text] of Object.entries(files)) expect(text, `${n} in ${file}`).toContain(n);
  });
});

describe("served from a sub-path", () => {
  const files = renderAll({ base: "/pdf-tools" }) as Record<string, string>;
  it("applies the file rules under the sub-path in every format", () => {
    for (const [name, text] of Object.entries(files)) {
      expect(text, name).toContain("/pdf-tools/_astro/");
      expect(text, name).toContain("/pdf-tools/pdfjs/");
    }
  });
  it("is unchanged by an empty base", () => {
    expect(renderAll({ base: "" })).toEqual(renderAll());
  });
});
