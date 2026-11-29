# Architecture

A short map for anyone reading or changing the code. The one rule everything is built around: **a user's file is read by the
page's own code, processed on their device, and handed back as a download. Nothing touches the network.**

## The shape

```
src/
  core/        Pure TypeScript with unit tests, no browser or Node APIs: page-range parsing, rotation maths, page
               layout for images-to-PDF, image scaling, crop maths, file naming, byte formatting, and ALL the wording
               (core/content/en.ts, typed by core/content/types.ts, ready for more languages).
  lib/         The browser code.
    tool-main.ts      Drives every tool's UI: file list, options, progress, cancel, results, downloads, size warnings.
    pdftools.worker.ts  A Web Worker that runs the heavy PDF jobs (merge, split, rotate, delete, compress, images to PDF).
    pdfops.ts         The PDF operations themselves, written against pdf-lib only, so they run under Node in the tests.
    jobs.ts           The message types between the page and the worker. Bytes move by transfer, never by network.
    imageops.ts       The image tools, on the main thread (canvas, createImageBitmap, SVG need the DOM).
    pdfjs-main.ts     pdf.js, loaded lazily, for reading and rendering PDFs (PDF to image, compress). Its fonts, character
                      maps and decoders are served from public/pdfjs/.
    crop-ui.ts        The crop tool's draggable box.
    routes.ts, url.ts URL rules, including a sub-path (PUBLIC_BASE_PATH).
  components/  One .astro component per tool's options, plus FileDrop (shared markup), FAQ list, page body.
  views/       Page layouts for the home page, hubs, converter, tool pages and about/privacy/contact.
  layouts/, shared/  The page shell: SEO tags, structured data, header, footer, open-source links.
  pages/       Astro routes: index, [slug] (every tool/hub/converter page), about, privacy, contact, 404.
  site.ts      Site-wide settings, read from build-time environment variables.
deploy/        config.mjs (build settings), headers.mjs (the CSP and caching rules, one source), the Docker/nginx files.
test/          Vitest: PDF operations on real bytes, the no-network rules, the headers, the built files.
e2e/run.mjs    62 checks in headless Chrome against a real server (see below).
public/        Static files copied as they are: icons, mascot images and the pdf.js support files.
assets/brand/  The mascot sources and the script that makes the favicons, mascot images and share card.
```

## How a tool runs

1. The visitor drops files on the page. `tool-main.ts` reads them into memory; nothing is uploaded.
2. For PDF jobs it posts the bytes to the worker (`pdftools.worker.ts`), which runs the operation with pdf-lib and posts the
   result bytes back. For image jobs `imageops.ts` decodes, draws and re-encodes with the canvas. Reading and rendering PDFs
   uses pdf.js on the main thread (its renderer needs a DOM canvas), which has its own nested worker.
3. Results become `Blob` URLs and download links, or a zip made by fflate. The blob URLs never leave the browser.

When the page has been idle for a few seconds, `warmUp` fetches the tool's own worker and pdf.js in the background, and
the `_astro/*` files are cached as immutable. That is why a tool still works if you switch the network off after the page
loaded.

## What keeps the promise true

| Layer | What | Where |
| --- | --- | --- |
| Design | No server code. The output is static files. | `astro.config.mjs` (`output: "static"`) |
| Browser | A Content-Security-Policy with `connect-src 'self'`, no third-party script, no framing, no form posts. | `deploy/headers.mjs` (written into `dist/` for Cloudflare, nginx, Caddy and Apache) |
| Source | Fails the build if code calls `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon` or `importScripts`, has a form with an action, or points a `src`/`href` at another site, outside a short documented allowlist. | `test/no-network.test.ts` |
| Build output | Fails if any built page, script or stylesheet loads from another origin. | `test/dist.test.ts` |
| Behaviour | Every tool runs in a real browser with the network off, and no request in the whole run has a body or goes to another host. | `e2e/run.mjs` |
| Supply chain | Exact dependency versions, a committed lockfile, a licence file generated from it, repeatable builds with published `SHA256SUMS`. | `package.json`, `pnpm-lock.yaml`, `scripts/` |

## Build-time settings

`deploy/config.mjs` reads `PUBLIC_SITE_URL`, `PUBLIC_BASE_PATH`, `PUBLIC_CONTACT_EMAIL`, `PUBLIC_REPO_URL` and
`PUBLIC_CF_BEACON_TOKEN` (see [`SELF-HOSTING.md`](SELF-HOSTING.md#the-settings)). `astro.config.mjs` uses them for the site
URL and base, and its `deploy-files` integration writes the header files, `robots.txt` and `security.txt` into `dist/` after the
pages are built.

## Adding a tool

See [`CONTRIBUTING.md`](../CONTRIBUTING.md#adding-a-tool).
