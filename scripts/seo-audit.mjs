// Audits the built HTML of a site for basic on-page SEO problems.
// Usage: node scripts/seo-audit.mjs <dist dir> [site url]    e.g. node scripts/seo-audit.mjs dist
// The site URL defaults to the one in dist/robots.txt (the address the build was made for, including any sub-path).
// Checks per page: title and description length, one h1, canonical, Open Graph, JSON-LD validity, image alt text, that
// referenced images and icons exist,
// thin content, internal links that do not resolve; across pages: duplicate titles and descriptions.
// Exits non-zero if any error is found (warnings do not fail).
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const [distArg, siteArg] = process.argv.slice(2);
if (!distArg) {
  console.error("Usage: node scripts/seo-audit.mjs <dist dir> [site url]");
  process.exit(2);
}
const dist = distArg;
let siteUrl = siteArg;
if (!siteUrl) {
  // The build writes robots.txt with the sitemap URL, which is the site's address plus any sub-path.
  const robots = join(dist, "robots.txt");
  siteUrl = existsSync(robots) ? /Sitemap:\s*(\S+)\/sitemap-index\.xml/.exec(readFileSync(robots, "utf8"))?.[1] : undefined;
  if (!siteUrl) {
    console.error(`No site URL given and none found in ${robots}`);
    process.exit(2);
  }
}
const site = siteUrl.replace(/\/$/, "");

const htmlFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith(".html")) htmlFiles.push(p);
  }
})(dist);

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'");
const attr = (tag, name) => decode(new RegExp(`${name}="([^"]*)"`, "i").exec(tag)?.[1] ?? "");
const metaContent = (html, key, value) => {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) if (attr(m[0], key) === value) return attr(m[0], "content");
  return undefined;
};
const textOf = (html) =>
  decode(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

// A site served from a sub-path (PUBLIC_BASE_PATH) has links like /pdf-tools/about/ that live at about/ in dist.
const basePath = new URL(site).pathname.replace(/\/$/, "");
const exists = (urlPath) => {
  let clean = decodeURIComponent(urlPath.split("#")[0].split("?")[0]);
  if (basePath && (clean === basePath || clean.startsWith(`${basePath}/`))) clean = clean.slice(basePath.length) || "/";
  const base = join(dist, clean);
  return (existsSync(base) && statSync(base).isFile()) || existsSync(join(base, "index.html")) || existsSync(base + ".html");
};

let errors = 0;
let warnings = 0;
const titles = new Map();
const descriptions = new Map();

for (const file of htmlFiles.sort()) {
  const route = "/" + relative(dist, file).replace(/index\.html$/, "").replace(/\.html$/, "");
  const html = readFileSync(file, "utf8");
  const problems = [];
  const err = (m) => problems.push(["ERROR", m]);
  const warn = (m) => problems.push(["warn ", m]);
  const is404 = route === "/404";

  const title = decode(/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").trim();
  if (!title) err("missing <title>");
  else {
    if (title.length > 65) warn(`title is ${title.length} chars (aim for 60 or fewer)`);
    if (!is404) titles.set(title, [...(titles.get(title) ?? []), route]);
  }

  const description = metaContent(html, "name", "description");
  if (!description) err("missing meta description");
  else {
    if (description.length < 70) warn(`description is only ${description.length} chars`);
    if (description.length > 165) warn(`description is ${description.length} chars (aim for 160 or fewer)`);
    if (!is404) descriptions.set(description, [...(descriptions.get(description) ?? []), route]);
  }

  const h1s = [...html.matchAll(/<h1\b/gi)].length;
  if (h1s !== 1) err(`${h1s} <h1> elements (want exactly 1)`);

  if (!/<html[^>]*\blang="/i.test(html)) err("missing lang on <html>");
  if (!/<meta[^>]*name="viewport"/i.test(html)) err("missing viewport meta");

  if (!is404) {
    const canonical = /<link[^>]*rel="canonical"[^>]*>/i.exec(html);
    const want = site + route;
    if (!canonical) err("missing canonical link");
    else if (attr(canonical[0], "href") !== want) err(`canonical is ${attr(canonical[0], "href")}, expected ${want}`);
    for (const key of ["og:title", "og:description", "og:url", "og:image"]) {
      if (!metaContent(html, "property", key)) err(`missing ${key}`);
    }
    if (!metaContent(html, "name", "twitter:card")) err("missing twitter:card");
  } else if (!/<meta[^>]*name="robots"[^>]*noindex/i.test(html)) {
    warn("404 page should have <meta name=\"robots\" content=\"noindex\">");
  }

  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1]);
      // A page may use one node, or a "@graph" of several (e.g. WebSite + FAQPage).
      const nodes = Array.isArray(data["@graph"]) ? data["@graph"] : [data];
      if (nodes.length === 0 || nodes.some((n) => !n["@type"])) err("JSON-LD has no @type");
    } catch {
      err("JSON-LD is not valid JSON");
    }
  }

  for (const m of html.matchAll(/<img\b[^>]*>/gi)) if (!/\balt=/.test(m[0])) err(`<img> without alt: ${attr(m[0], "src")}`);

  // Images and icons the page points at must exist in the build (a tag alone is not enough).
  const assetRefs = [
    metaContent(html, "property", "og:image"),
    ...[...html.matchAll(/<link\b[^>]*>/gi)].filter((m) => /\b(icon|apple-touch-icon)\b/.test(attr(m[0], "rel"))).map((m) => attr(m[0], "href")),
    ...[...html.matchAll(/<img\b[^>]*>/gi)].map((m) => attr(m[0], "src")),
  ].filter(Boolean);
  for (const ref of new Set(assetRefs)) {
    if (ref.startsWith("data:")) continue;
    const isInternal = ref.startsWith("/") || ref.startsWith(site);
    if (isInternal && !exists(ref.startsWith(site) ? ref.slice(site.length) : ref)) err(`referenced file is missing from the build: ${ref}`);
  }

  const main = /<main[\s\S]*?<\/main>/i.exec(html)?.[0] ?? html;
  const words = textOf(main).split(" ").filter(Boolean).length;
  if (!is404 && !["/about/", "/contact/", "/privacy/"].includes(route) && words < 250) warn(`only ${words} words of content (tool pages want ~300+)`);

  const seenLinks = new Set();
  for (const m of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attr(m[0], "href");
    if (!href || href.startsWith("mailto:") || href.startsWith("#")) continue;
    const internal = href.startsWith("/") || href.startsWith(site);
    if (!internal || seenLinks.has(href)) continue;
    seenLinks.add(href);
    const path = href.startsWith(site) ? href.slice(site.length) || "/" : href;
    if (!exists(path)) err(`broken internal link: ${href}`);
    else if (!path.split("#")[0].split("?")[0].endsWith("/") && !/\.[a-z0-9]+$/i.test(path)) warn(`internal link without trailing slash: ${href}`);
  }

  console.log(`${route}  (${words} words)`);
  for (const [level, msg] of problems) {
    console.log(`   ${level} ${msg}`);
    if (level === "ERROR") errors++;
    else warnings++;
  }
}

for (const [label, map] of [["title", titles], ["description", descriptions]]) {
  for (const [text, routes] of map) {
    if (routes.length > 1) {
      console.log(`ERROR duplicate ${label} on ${routes.join(", ")}: ${text.slice(0, 70)}`);
      errors++;
    }
  }
}

// Site-level files.
const robots = join(dist, "robots.txt");
if (!existsSync(robots)) {
  console.log("ERROR missing robots.txt");
  errors++;
} else if (!readFileSync(robots, "utf8").includes(`${site}/sitemap-index.xml`)) {
  console.log("ERROR robots.txt does not point at the sitemap");
  errors++;
}
if (!existsSync(join(dist, "sitemap-index.xml"))) {
  console.log("ERROR missing sitemap-index.xml");
  errors++;
} else {
  const sitemap = readFileSync(join(dist, "sitemap-0.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const pages = htmlFiles.map((f) => site + "/" + relative(dist, f).replace(/index\.html$/, "").replace(/\.html$/, "")).filter((u) => !u.endsWith("/404"));
  for (const p of pages) if (!urls.includes(p)) { console.log(`ERROR page missing from sitemap: ${p}`); errors++; }
  for (const u of urls) if (!pages.includes(u)) { console.log(`ERROR sitemap lists a page that does not exist: ${u}`); errors++; }
}

console.log(`\n${htmlFiles.length} pages, ${errors} errors, ${warnings} warnings`);
process.exit(errors > 0 ? 1 : 0);
