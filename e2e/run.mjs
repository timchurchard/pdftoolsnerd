// End-to-end check of PDF Tools Nerd in a real browser (headless Chrome), against the built site.
//
//   pnpm e2e                  (builds the site, then runs this)
//   pnpm e2e:run              (run only, if dist/ is already built)
//
// It builds its own test files (a text PDF made by Chrome itself, a scanned PDF, photos with and without
// a rotation tag, a poster-size page, a corrupt PDF ...), serves dist/ with exactly the headers production
// sends (it reads the _headers that the build wrote into dist/, so the Content-Security-Policy and the caching rules are really in
// force), and then uses every tool the way a visitor would. Besides "does it finish", it checks the
// things that have actually gone wrong before: output pixels after a turn, what happens after Cancel,
// bad files mixed in with good ones, duplicate output names, a compressor that would make a file bigger,
// the tools still working with the network off, and that nothing is ever sent anywhere.
//
// Needs Chrome or Chromium (set CHROME_BIN if it isn't in a usual place). Not part of CI.
//
// Note: page.$eval and page.evaluate are Puppeteer's helpers for running our own fixed snippets inside the test
// page (click a button, read some text). They are not JavaScript eval() of anything untrusted.
import http from "node:http";
import { createRequire } from "node:module";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const puppeteer = require("puppeteer-core");
const sharp = require("sharp");
const { PDFDocument, StandardFonts } = require("pdf-lib");

const APP = fileURLToPath(new URL("..", import.meta.url));
const DIST = join(APP, "dist");
// Two ways to run:
//   default            serve dist/ here, with the headers the build wrote into dist/_headers
//   E2E_BASE_URL=...   test a server that is already running (for example the Docker image, `pnpm e2e:docker`), so its
//                      own header config is what gets tested. dist/ is not needed.
// E2E_BASE_PATH=/pdf-tools is for a site built with PUBLIC_BASE_PATH=/pdf-tools; it is served under that path.
const EXTERNAL = process.env.E2E_BASE_URL?.replace(/\/+$/, "");
const BASE_PATH = (process.env.E2E_BASE_PATH ?? "").replace(/\/+$/, "");
if (!EXTERNAL && !existsSync(join(DIST, "index.html"))) {
  console.error("dist/ is missing: build the app first (pnpm build).");
  process.exit(2);
}
// A default build has no third-party script. One made with PUBLIC_CF_BEACON_TOKEN loads Cloudflare's analytics
// beacon, which posts page views to cloudflareinsights.com: those requests are expected then, and only then.
const homeHtml = EXTERNAL ? await (await fetch(`${EXTERNAL}${BASE_PATH}/`)).text() : await readFile(join(DIST, "index.html"), "utf8");
const BUILT_WITH_BEACON = homeHtml.includes("static.cloudflareinsights.com");
const isBeaconHost = (h) => BUILT_WITH_BEACON && (h === "static.cloudflareinsights.com" || h === "cloudflareinsights.com");
const CHROME =
  process.env.CHROME_BIN ??
  ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(existsSync);
if (!CHROME) {
  console.error("No Chrome or Chromium found: set CHROME_BIN.");
  process.exit(2);
}

// ---------------------------------------------------------------- reporting

let passed = 0;
const failures = [];
function check(name, ok, detail = "") {
  if (ok) passed++;
  else failures.push(`${name}${detail ? `  (${detail})` : ""}`);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
}
const section = (title) => console.log(`\n--- ${title}`);

// ---------------------------------------------------------------- the server: dist/ plus the real _headers

function parseHeaders(text) {
  const rules = [];
  let current = null;
  for (const raw of text.split("\n")) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      current = { pattern: raw.trim(), headers: {} };
      rules.push(current);
    } else if (current) {
      const i = raw.indexOf(":");
      current.headers[raw.slice(0, i).trim().toLowerCase()] = raw.slice(i + 1).trim();
    }
  }
  return rules;
}
const RULES = EXTERNAL ? [] : parseHeaders(await readFile(join(DIST, "_headers"), "utf8"));
const headersFor = (pathname) => {
  const out = {};
  for (const r of RULES) {
    const re = new RegExp("^" + r.pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
    if (re.test(pathname)) Object.assign(out, r.headers);
  }
  return out;
};
const MIME = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".webp": "image/webp", ".xml": "application/xml", ".txt": "text/plain", ".wasm": "application/wasm",
  ".ttf": "font/ttf", ".pfb": "application/octet-stream",
};
const server = http.createServer(async (req, res) => {
  let pathname = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  if (BASE_PATH) {
    // Served under a sub-path: the files are looked up (and the header rules matched) without it.
    if (pathname !== BASE_PATH && !pathname.startsWith(`${BASE_PATH}/`)) {
      res.writeHead(404);
      res.end("outside the base path");
      return;
    }
    pathname = pathname.slice(BASE_PATH.length) || "/";
  }
  try {
    let file = join(DIST, pathname);
    if (file.endsWith("/")) file += "index.html";
    const body = await readFile(file);
    res.writeHead(200, { "content-type": MIME[file.slice(file.lastIndexOf("."))] ?? "application/octet-stream", ...headersFor(pathname) });
    res.end(body);
  } catch {
    res.writeHead(404, headersFor(pathname));
    res.end("not found");
  }
});
if (!EXTERNAL) await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = (EXTERNAL ?? `http://127.0.0.1:${server.address().port}`) + BASE_PATH;
const HOST = new URL(BASE).hostname;
console.log(`Testing ${BASE}${EXTERNAL ? " (already running)" : ""}`);

// ---------------------------------------------------------------- test files

const FIX = await mkdtemp(join(tmpdir(), "pdftools-e2e-"));
const fix = (name) => join(FIX, name);

async function makeFixtures(browser) {
  const photo = await sharp({ create: { width: 2400, height: 1800, channels: 3, background: "#4a7a9b" } }).jpeg({ quality: 80 }).toBuffer();
  const smallPhoto = await sharp(photo).resize(1200, 900).jpeg().toBuffer();
  await writeFile(fix("large.jpg"), photo);
  // A phone photo: the pixels are 1600x1200 and a tag says "turn me": the output must be 1200x1600.
  await writeFile(fix("sideways.jpg"), await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#a04a5b" } }).withMetadata({ orientation: 6 }).jpeg().toBuffer());
  await writeFile(fix("drawing.png"), await sharp({ create: { width: 600, height: 400, channels: 4, background: { r: 20, g: 90, b: 40, alpha: 1 } } }).png().toBuffer());
  await writeFile(fix("art.webp"), await sharp({ create: { width: 500, height: 500, channels: 3, background: "#333377" } }).webp().toBuffer());
  await writeFile(fix("dup.png"), await sharp({ create: { width: 80, height: 60, channels: 3, background: "#aa3333" } }).png().toBuffer());
  await writeFile(fix("dup.webp"), await sharp({ create: { width: 80, height: 60, channels: 3, background: "#3333aa" } }).webp().toBuffer());
  await writeFile(fix("drawing.svg"), `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#285840"/><circle cx="300" cy="200" r="80" fill="#e8f0e8"/></svg>`);
  // 300x100, left half red, right half blue: after a turn to the right it must be 100x300 with red on top.
  const halves = Buffer.alloc(300 * 100 * 3);
  for (let y = 0; y < 100; y++) for (let x = 0; x < 300; x++) {
    const i = (y * 300 + x) * 3;
    if (x < 150) halves[i] = 255; else halves[i + 2] = 255;
  }
  await sharp(halves, { raw: { width: 300, height: 100, channels: 3 } }).png().toFile(fix("halves.png"));
  // Big noisy images that take a few seconds to embed, so there is time to press Cancel.
  for (let i = 1; i <= 3; i++) {
    await sharp(randomBytes(2000 * 1600 * 3), { raw: { width: 2000, height: 1600, channels: 3 } }).png({ compressionLevel: 1 }).toFile(fix(`noise${i}.png`));
  }

  // PDFs. multi: three blank pages and a photo page. scan: two full-page photos.
  const multi = await PDFDocument.create();
  for (let i = 0; i < 3; i++) multi.addPage([595.28, 841.89]);
  const p4 = multi.addPage([595.28, 841.89]);
  p4.drawImage(await multi.embedJpg(photo), { x: 0, y: 0, width: 595.28, height: 841.89 });
  await writeFile(fix("multi.pdf"), await multi.save());
  const scan = await PDFDocument.create();
  for (let i = 0; i < 2; i++) {
    const p = scan.addPage([595.28, 841.89]);
    p.drawImage(await scan.embedJpg(smallPhoto), { x: 0, y: 0, width: 595.28, height: 841.89 });
  }
  await writeFile(fix("scan.pdf"), await scan.save());
  const poster = await PDFDocument.create();
  poster.addPage([2384, 3370]); // A0
  await writeFile(fix("poster.pdf"), await poster.save());
  await writeFile(fix("corrupt.pdf"), Buffer.concat([(await readFile(fix("multi.pdf"))).subarray(0, 400), Buffer.from([1, 2, 3, 4, 5, 6, 7, 8, 9])]));
  await writeFile(fix("note.heic"), Buffer.from([0, 0, 0, 24, 102, 116, 121, 112, 104, 101, 105, 99]));

  // A realistic text PDF, made by Chrome itself (compressed streams, embedded fonts): the kind most people have.
  const paragraphs = Array.from({ length: 139 }, (_, i) => `<p>Section ${i + 1}. The quick brown fox jumps over the lazy dog while the committee reviews paragraph ${i + 1} of the annual report, covering budgets, timelines, risks, staffing and the long list of decisions still outstanding for the coming quarter.</p>`).join("");
  const page = await browser.newPage();
  await page.setContent(`<html><body style="font-family:serif;font-size:12pt;margin:2cm"><h1>Annual report</h1>${paragraphs}</body></html>`);
  await writeFile(fix("chrome-text.pdf"), await page.pdf({ format: "A4" }));
  await page.close();
}

// ---------------------------------------------------------------- driving the tools

async function waitForReady(page, timeout = 30000) {
  // Ready = the run button is enabled (a file was accepted) or an error is showing.
  await page.waitForFunction(
    () => !document.querySelector("[data-role='run']").disabled || !document.querySelector("[data-role='error']").hidden,
    { timeout },
  );
  await new Promise((r) => setTimeout(r, 150));
}
async function open(page, path) {
  await page.goto(BASE + path, { waitUntil: "networkidle0" });
}
async function add(page, files) {
  await (await page.$('input[type="file"]')).uploadFile(...files.map(fix));
  await waitForReady(page);
}
async function press(page, role) {
  await page.$eval(`[data-role='${role}']`, (b) => b.click());
}
async function finish(page, timeout = 90000) {
  await page.waitForFunction(
    () => !document.querySelector("[data-role='results']").hidden || !document.querySelector("[data-role='error']").hidden,
    { timeout },
  );
  return state(page);
}
async function state(page) {
  return page.evaluate(() => ({
    results: document.querySelector("[data-role='results']").hidden ? "" : document.querySelector("[data-role='results']").textContent,
    error: document.querySelector("[data-role='error']").hidden ? "" : document.querySelector("[data-role='error']").textContent,
    items: document.querySelectorAll("[data-role='list'] li").length,
    links: [...document.querySelectorAll("[data-role='results'] a")].map((a) => a.textContent),
    hasZip: !!document.querySelector("[data-role='results'] [data-role='zip']"),
  }));
}
async function runTool(page, path, files, { before, wait } = {}) {
  await open(page, path);
  await add(page, files);
  if (before) await before(page);
  await press(page, "run");
  return finish(page, wait);
}
// Saves the way a visitor does: clicks the download link and reads what the browser wrote to disk. (Reading the
// blob with fetch() is not an option: the Content-Security-Policy, rightly, doesn't allow the page to fetch blobs.)
const DOWNLOADS = join(FIX, "downloads");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function download(page, index = 0) {
  const name = await page.evaluate((i) => document.querySelectorAll("[data-role='results'] a")[i].download, index);
  await rm(join(DOWNLOADS, name), { force: true });
  await page.evaluate((i) => document.querySelectorAll("[data-role='results'] a")[i].click(), index);
  for (let t = 0; t < 150; t++) {
    if (existsSync(join(DOWNLOADS, name))) {
      await sleep(150); // let the browser finish writing
      return readFile(join(DOWNLOADS, name));
    }
    await sleep(100);
  }
  throw new Error(`the download "${name}" never arrived`);
}
const isPdf = (buf) => buf.subarray(0, 4).toString("latin1") === "%PDF";
const isJpeg = (buf) => buf[0] === 0xff && buf[1] === 0xd8;
const isPng = (buf) => buf.subarray(1, 4).toString("latin1") === "PNG";
const pdfPages = async (buf) => (await PDFDocument.load(buf)).getPageCount();
const dims = async (buf) => {
  const m = await sharp(buf).metadata();
  return `${m.width}x${m.height}`;
};
async function pixel(buf, x, y) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const i = (y * info.width + x) * 4;
  return [data[i], data[i + 1], data[i + 2], data[i + 3]];
}
const near = (px, [r, g, b]) => Math.abs(px[0] - r) < 40 && Math.abs(px[1] - g) < 40 && Math.abs(px[2] - b) < 40 && px[3] > 200;
async function pdfText(buf) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(buf),
    isEvalSupported: false,
    standardFontDataUrl: join(APP, "public/pdfjs/standard_fonts/"),
  }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    pages.push((await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" "));
  }
  return pages;
}
// ---------------------------------------------------------------- the run

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--disable-dev-shm-usage", ...(process.env.CHROME_SANDBOX ? [] : ["--no-sandbox"])],
});
await makeFixtures(browser);
await mkdir(DOWNLOADS, { recursive: true });
await (await browser.target().createCDPSession()).send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: DOWNLOADS });

const page = await browser.newPage();
const problems = { pageErrors: [], cspMessages: [], nonGet: [], hosts: new Set() };
page.on("pageerror", (e) => problems.pageErrors.push(String(e?.message ?? e).slice(0, 200)));
page.on("console", (m) => {
  const t = m.text();
  if (/Content Security Policy|Refused to/i.test(t)) problems.cspMessages.push(t.slice(0, 200));
});
page.on("request", (r) => {
  const u = new URL(r.url());
  if ((r.method() !== "GET" || r.postData()) && !isBeaconHost(u.hostname)) problems.nonGet.push(`${r.method()} ${r.url()}`);
  if (u.protocol.startsWith("http") && u.hostname !== HOST) problems.hosts.add(u.hostname);
});

section("PDF to images, images to PDF");
{
  let s = await runTool(page, "/jpg-to-pdf/", ["large.jpg", "sideways.jpg"]);
  let out = await download(page);
  check("jpg-to-pdf makes a 2-page PDF", isPdf(out) && (await pdfPages(out)) === 2, s.results.slice(0, 60));
  s = await runTool(page, "/png-to-pdf/", ["drawing.png"]);
  check("png-to-pdf makes a PDF", isPdf(await download(page)), s.results.slice(0, 50));
  s = await runTool(page, "/image-to-pdf/", ["drawing.png", "art.webp", "sideways.jpg"]);
  out = await download(page);
  check("image-to-pdf mixes PNG, WebP and a sideways JPG into 3 pages", isPdf(out) && (await pdfPages(out)) === 3);

  await open(page, "/image-to-pdf/");
  await (await page.$('input[type="file"]')).uploadFile(fix("drawing.svg"));
  await new Promise((r) => setTimeout(r, 600));
  s = await state(page);
  check("image-to-pdf turns an SVG away on the way in (not after the button)", s.items === 0 && /isn't a JPG, PNG or WebP/.test(s.error), s.error.slice(0, 70));

  s = await runTool(page, "/pdf-to-jpg/", ["multi.pdf"]);
  check("pdf-to-jpg: 4 pages, 4 JPGs", s.links.length === 4 && isJpeg(await download(page)), s.results.slice(0, 50));
  s = await runTool(page, "/pdf-to-jpg/", ["multi.pdf"], { before: (p) => p.type("[data-opt='pages']", "1-2, last") });
  check("pdf-to-jpg honours the page range '1-2, last' (3 files)", s.links.length === 3, s.results.slice(0, 50));
  s = await runTool(page, "/pdf-to-jpg/", ["multi.pdf"], { before: (p) => p.type("[data-opt='pages']", "banana") }).catch(() => state(page));
  s = await state(page);
  check("a bad page range explains itself", /banana/.test(s.error), s.error.slice(0, 70));
  s = await runTool(page, "/pdf-to-png/", ["scan.pdf"]);
  check("pdf-to-png: 2 pages, PNG output", s.links.length === 2 && isPng(await download(page)));
  s = await runTool(page, "/pdf-to-jpg/", ["poster.pdf"], { before: (p) => p.select("[data-opt='scale']", "2") });
  check("an A0 page at high resolution still converts, and says it was scaled down", s.links.length === 1 && /scaled down/.test(s.results));
}

section("Merge, split, rotate, delete");
{
  let s = await runTool(page, "/merge-pdf/", ["multi.pdf", "scan.pdf"]);
  check("merge-pdf: 4 + 2 = 6 pages", (await pdfPages(await download(page))) === 6, s.results.slice(0, 50));

  await open(page, "/merge-pdf/");
  await (await page.$('input[type="file"]')).uploadFile(fix("corrupt.pdf"), fix("multi.pdf"), fix("scan.pdf"));
  await new Promise((r) => setTimeout(r, 3500));
  s = await state(page);
  check("merge: a corrupt PDF dropped with two good ones is refused, the good ones are added", s.items === 2 && /corrupt\.pdf/.test(s.error), `${s.items} in list; ${s.error.slice(0, 50)}`);
  s = await runTool(page, "/merge-pdf/", ["note.heic"]).catch(() => state(page));
  s = await state(page);
  check("merge refuses a HEIC in plain words", /isn't|doesn't look like a PDF/.test(s.error), s.error.slice(0, 60));

  s = await runTool(page, "/split-pdf/", ["multi.pdf"]);
  check("split every page: 4 one-page PDFs and a zip button", s.links.length === 4 && s.hasZip);
  s = await runTool(page, "/split-pdf/", ["multi.pdf"], { before: async (p) => { await p.click('input[value="extract"]'); await p.type("[data-opt='pages']", "last, 1"); } });
  check("split extract 'last, 1' makes one 2-page PDF", s.links.length === 1 && (await pdfPages(await download(page))) === 2);

  s = await runTool(page, "/rotate-pdf/", ["multi.pdf"]);
  let rot = await PDFDocument.load(await download(page));
  check("rotate-pdf (all pages, 90): every page is turned 90", rot.getPages().every((p) => p.getRotation().angle === 90));
  check("rotate-pdf says 'Done', not 'no saving'", /Done/.test(s.results) && !/no saving/.test(s.results), s.results.slice(0, 50));
  s = await runTool(page, "/rotate-pdf/", ["multi.pdf"], { before: async (p) => { await p.click('input[value="chosen"]'); await p.type("[data-opt='pages']", "1"); } });
  rot = await PDFDocument.load(await download(page));
  check("rotate-pdf (page 1 only): only the first page is turned", rot.getPage(0).getRotation().angle === 90 && rot.getPage(1).getRotation().angle === 0);

  s = await runTool(page, "/delete-pdf-pages/", ["multi.pdf"], { before: (p) => p.type("[data-opt='pages']", "1-2, last") });
  check("delete-pdf-pages '1-2, last' leaves 1 page", (await pdfPages(await download(page))) === 1);
  await open(page, "/delete-pdf-pages/");
  await add(page, ["multi.pdf"]);
  await page.type("[data-opt='pages']", "1-4");
  await press(page, "run");
  await new Promise((r) => setTimeout(r, 600));
  s = await state(page);
  check("deleting every page is explained, not a vague failure", /every page/.test(s.error), s.error.slice(0, 70));
}

section("Compress PDF");
{
  await open(page, "/compress-pdf/");
  const def = await page.evaluate(() => document.querySelector("input[name='compressmode']:checked")?.value);
  check("compress-pdf defaults to the mode that keeps the text", def === "lossless", def);

  const original = await readFile(fix("chrome-text.pdf"));
  let s = await runTool(page, "/compress-pdf/", ["chrome-text.pdf"]);
  const lossless = await download(page);
  check("lossless compress shrinks a real text PDF by at least 20%", lossless.length < original.length * 0.8, `${original.length} -> ${lossless.length}`);
  const before = await pdfText(original);
  const after = await pdfText(lossless);
  check("lossless compress keeps every page and every word", before.length === after.length && before.every((t, i) => t === after[i]), `${before.length} pages`);

  s = await runTool(page, "/compress-pdf/", ["chrome-text.pdf"], { before: (p) => p.click('input[value="rasterize"]') });
  const raster = await download(page);
  check("'text becomes images' on a text PDF hands the original back instead of a bigger file", raster.length === original.length && /original file back/.test(s.results), `${raster.length} vs ${original.length}`);

  s = await runTool(page, "/compress-pdf/", ["scan.pdf"], { before: (p) => p.click('input[value="rasterize"]') });
  const scanOut = await download(page);
  check("'text becomes images' on a scan makes it smaller", isPdf(scanOut) && scanOut.length < (await readFile(fix("scan.pdf"))).length, `${scanOut.length}`);
}

section("Image tools");
{
  let s = await runTool(page, "/png-to-jpg/", ["drawing.png"]);
  check("png-to-jpg gives a JPG", isJpeg(await download(page)));
  await open(page, "/png-to-jpg/");
  await (await page.$('input[type="file"]')).uploadFile(fix("large.jpg"));
  await new Promise((r) => setTimeout(r, 600));
  s = await state(page);
  check("png-to-jpg turns a JPG away in plain words", s.items === 0 && /isn't a PNG/.test(s.error), s.error.slice(0, 60));
  s = await runTool(page, "/jpg-to-png/", ["sideways.jpg"]);
  const png = await download(page);
  check("jpg-to-png: PNG, and a phone photo comes out upright (1200x1600)", isPng(png) && (await dims(png)) === "1200x1600", await dims(png));
  s = await runTool(page, "/webp-to-jpg/", ["art.webp"]);
  check("webp-to-jpg gives a JPG", isJpeg(await download(page)));
  s = await runTool(page, "/webp-to-png/", ["art.webp"]);
  check("webp-to-png gives a PNG", isPng(await download(page)));
  s = await runTool(page, "/svg-to-png/", ["drawing.svg"]);
  check("svg-to-png gives a 600x400 PNG", (await dims(await download(page))) === "600x400");

  s = await runTool(page, "/image-converter/", ["dup.png", "dup.webp"]);
  const names = s.links.map((l) => l.replace(/^Download /, "").replace(/ \(.*$/, ""));
  check("two outputs with the same name get different names (and a zip)", s.links.length === 2 && new Set(names).size === 2 && s.hasZip, names.join(", "));

  s = await runTool(page, "/resize-image/", ["large.jpg"]);
  check("resize 50%: 2400x1800 -> 1200x900", (await dims(await download(page))) === "1200x900");
  s = await runTool(page, "/resize-image/", ["large.jpg"], { before: async (p) => { await p.click('input[value="fit"]'); await p.type("[data-opt='maxwidth']", "800"); } });
  check("resize to fit 800 wide keeps the shape (800x600)", (await dims(await download(page))) === "800x600");

  s = await runTool(page, "/compress-image/", ["large.jpg"]);
  const smaller = await download(page);
  check("compress-image never returns a bigger file", smaller.length <= (await readFile(fix("large.jpg"))).length, `${smaller.length}`);
  check("compress-image says 'saved' (it is a size tool)", /saved|no saving/.test(s.results));

  // The turn buttons, checked on the output pixels, not just "it finished".
  const turned = async (button) => {
    await open(page, "/rotate-image/");
    await add(page, ["halves.png"]);
    if (button) await page.click(`[data-role='list'] button[data-action='${button}']`);
    const transform = await page.$eval("[data-role='list'] .thumb img", (i) => i.style.transform);
    await press(page, "run");
    await finish(page);
    return { buf: await download(page), transform };
  };
  let r = await turned("right");
  check("rotate right: 100x300, red on top, blue below", (await dims(r.buf)) === "100x300" && near(await pixel(r.buf, 50, 5), [255, 0, 0]) && near(await pixel(r.buf, 50, 294), [0, 0, 255]));
  check("rotate right: the file card shows the turn", /rotate\(90deg\)/.test(r.transform), r.transform);
  r = await turned("left");
  check("rotate left: blue on top, red below", (await dims(r.buf)) === "100x300" && near(await pixel(r.buf, 50, 5), [0, 0, 255]) && near(await pixel(r.buf, 50, 294), [255, 0, 0]));
  r = await turned("fliph");
  check("flip horizontally: 300x100 with blue on the left", (await dims(r.buf)) === "300x100" && near(await pixel(r.buf, 5, 50), [0, 0, 255]) && near(await pixel(r.buf, 294, 50), [255, 0, 0]));
  check("flip: the file card shows the mirror", /scale\(-1, 1\)/.test(r.transform), r.transform);

  await open(page, "/crop-image/");
  await (await page.$('input[type="file"]')).uploadFile(fix("large.jpg"));
  await page.waitForFunction(() => !document.querySelector("[data-role='stage']").hidden, { timeout: 20000 });
  await page.evaluate(() => {
    for (const [role, v] of [["in-left", 100], ["in-top", 50], ["in-right", 100], ["in-bottom", 50]]) {
      const el = document.querySelector(`[data-role='${role}']`);
      el.value = String(v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  await press(page, "run");
  await finish(page);
  check("crop 100/50/100/50 from 2400x1800 -> 2200x1700", (await dims(await download(page))) === "2200x1700");
}

section("Cancel, then run again");
{
  await open(page, "/png-to-pdf/");
  await add(page, ["noise1.png", "noise2.png", "noise3.png"]);
  await page.evaluate(async () => {
    document.querySelector("[data-role='run']").click();
    await new Promise((r) => setTimeout(r, 150));
    document.querySelector("[data-role='cancel']").click();
  });
  await new Promise((r) => setTimeout(r, 1200));
  let s = await page.evaluate(() => ({ runDisabled: document.querySelector("[data-role='run']").disabled, progressHidden: document.querySelector("[data-role='progress']").hidden }));
  check("after Cancel the page is idle again (run enabled, no progress bar)", !s.runDisabled && s.progressHidden);
  await press(page, "run");
  s = await finish(page, 120000);
  check("pressing Run again after Cancel works", s.results !== "" && s.error === "", (s.error || s.results).slice(0, 60));
}

section("Phone width");
{
  await page.setViewport({ width: 375, height: 812, hasTouch: true, isMobile: true });
  for (const path of ["/", "/jpg-to-pdf/", "/pdf-to-jpg/", "/compress-pdf/", "/crop-image/", "/rotate-image/", "/pdf-tools/", "/image-tools/"]) {
    await open(page, path);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(`${path} has no sideways scroll at 375px`, over <= 1, `${over}px over`);
  }
  await page.setViewport({ width: 1000, height: 800 });
}

section("Nothing is sent anywhere");
check("no script errors on any page", problems.pageErrors.length === 0, problems.pageErrors.slice(0, 2).join(" | "));
check("the Content-Security-Policy blocked nothing the tools needed", problems.cspMessages.length === 0, problems.cspMessages.slice(0, 2).join(" | "));
check("no request anywhere was a POST or carried a body", problems.nonGet.length === 0, problems.nonGet.slice(0, 2).join(" | "));
// A default build has no analytics, so it must contact nobody but itself (BUILT_WITH_BEACON is set near the top). A build made with PUBLIC_CF_BEACON_TOKEN
// may also load the beacon from Cloudflare (the harness still checks that nothing else is contacted).
check(
  BUILT_WITH_BEACON ? "only the analytics beacon's hosts are contacted (this build has a beacon token)" : "no other host was contacted at all (this build has no analytics)",
  [...problems.hosts].every(isBeaconHost),
  [...problems.hosts].join(", ") || "none",
);

section("The tools keep working with the network off");
{
  // A fresh browser context has an empty cache, like a first visit. Load the page, give it its few idle
  // seconds to fetch the tool's own code (as the privacy page says), switch the network off, then use it.
  for (const [path, files] of [
    ["/jpg-to-pdf/", ["large.jpg"]],
    ["/merge-pdf/", ["multi.pdf"]],
    ["/split-pdf/", ["multi.pdf"]],
    ["/compress-pdf/", ["chrome-text.pdf"]],
    ["/pdf-to-jpg/", ["multi.pdf"]],
    ["/png-to-jpg/", ["drawing.png"]],
    ["/resize-image/", ["large.jpg"]],
  ]) {
    const context = await browser.createBrowserContext();
    const offline = await context.newPage();
    await offline.goto(BASE + path, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 4500));
    await offline.setOfflineMode(true);
    await (await offline.$('input[type="file"]')).uploadFile(...files.map(fix));
    await waitForReady(offline).catch(() => {});
    await offline.$eval("[data-role='run']", (b) => b.click()).catch(() => {});
    const s = await finish(offline, 60000).catch(() => ({ results: "", error: "timed out" }));
    check(`${path} works offline`, s.results !== "" && s.error === "", (s.error || s.results).slice(0, 60));
    await context.close();
  }
}

// ---------------------------------------------------------------- done

await browser.close();
if (!EXTERNAL) server.close();
await rm(FIX, { recursive: true, force: true });
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log("\nFailed:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
