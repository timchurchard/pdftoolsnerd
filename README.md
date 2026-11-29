# PDF Tools Nerd

**Free PDF and image tools that run entirely in your browser. Your files never leave your device.**

Live site: **<https://pdftoolsnerd.com>** · [Self-host it](docs/SELF-HOSTING.md) · [Check the privacy claim yourself](docs/VERIFY-PRIVACY.md)

![The PDF Tools Nerd home page](docs/screenshot.png)

Merge, split, rotate and compress PDFs; turn PDFs into images and images into PDFs; convert, resize, crop and compress
photos. No account, no upload, no watermark, no file-count limit.

Most PDF sites send your file to their server. Plenty of PDFs are private: payslips, contracts, passport scans. So this
project makes the claim **checkable** instead of asking for trust:

- the source is public and MIT licensed (you are reading it);
- every tool is code that runs in the page; there is no server-side code at all;
- the page is served with a Content-Security-Policy that stops it talking to any other server;
- a test fails the build if tool code could open a network connection, and the end-to-end tests run every tool with the
  network switched off and assert that no request ever carries a body;
- the build is repeatable, so you can check that the site matches the code;
- it is plain static files, so you can [run your own copy](docs/SELF-HOSTING.md), even on a network with no internet.

[`docs/VERIFY-PRIVACY.md`](docs/VERIFY-PRIVACY.md) walks through six ways to check, from "turn the Wi-Fi off" (a minute) to
"build it yourself and compare hashes".

## What it does

| PDF | Images |
| --- | --- |
| Merge PDF · Split PDF · Rotate PDF · Delete PDF pages · Compress PDF | Convert (PNG, JPG, WebP, SVG to PNG) · Resize · Compress · Rotate · Crop |
| PDF to JPG · PDF to PNG | JPG, PNG or any image to PDF |

Twenty tool pages, two hub pages and a converter page, plus about, privacy and contact: 28 pages in all.

**What it deliberately does not do:** no OCR, no Word or Excel conversion, no password removal, no editing of text inside a
PDF, and no uploads, ever. Those jobs either can't be done well in a browser or would need a server. When a file is too
big for a browser's memory the tool warns you (soft limits: about 100 MB or 300 pages) rather than pretending there's no limit.
Password-protected PDFs are refused with a clear message.

## Self-host in 60 seconds

```sh
docker run --rm -p 8080:8080 ghcr.io/timchurchard/pdftoolsnerd:latest
```

Open <http://localhost:8080>. The image is nginx serving static files, running as a non-root user. No Docker? Unzip the
`dist.zip` from a [release](https://github.com/timchurchard/pdftoolsnerd/releases) into any web server's folder. The
[self-hosting guide](docs/SELF-HOSTING.md) has nginx, Caddy, Apache, Cloudflare and Netlify examples, serving from a sub-path,
your own domain and contact address, and air-gapped use. (The image is published from the first tagged release.)

## Run it from source

You need Node.js (version in `.nvmrc`; 22.23.4 or newer works) and pnpm 10 (`corepack enable` installs the right one).

```sh
git clone https://github.com/timchurchard/pdftoolsnerd.git
cd pdftoolsnerd
corepack enable
pnpm install --frozen-lockfile
pnpm dev            # http://localhost:4321, live reload
```

| Command | What it does |
| --- | --- |
| `pnpm build` | Builds the site into `dist/` |
| `pnpm test` | Unit tests (PDF operations on real bytes, the pure logic, the no-network rules, the headers; plus the checks on `dist/` if it is built) |
| `pnpm typecheck` | `astro check` |
| `pnpm e2e` | Builds, then drives every tool in headless Chrome (62 checks, including the network-off and nothing-is-sent ones) |
| `pnpm e2e:docker` | The same 62 checks against the Docker image |
| `pnpm seo` | Builds, then audits the pages (titles, descriptions, links, structured data); must stay at 0 errors |
| `pnpm sums` | Prints `SHA256SUMS` for `dist/` |
| `pnpm licenses:update` | Regenerates `THIRD-PARTY-LICENSES.md` |

The e2e run needs Chrome or Chromium (set `CHROME_BIN` if it isn't in a usual place).

## Verify the build

```sh
export SOURCE_DATE_EPOCH="$(git log -1 --format=%ct)"
pnpm install --frozen-lockfile && pnpm build
pnpm --silent sums | diff - SHA256SUMS      # SHA256SUMS comes with each GitHub release
```

Builds are byte-for-byte repeatable on the machine this was developed on (same folder, a different folder after a fresh
install, and inside the Docker image). Other operating systems and Node versions haven't been tried. Details and the honest
limits are in [`docs/VERIFY-PRIVACY.md`](docs/VERIFY-PRIVACY.md).

## Browser support

The tests run in **Chrome only** (headless, on Linux). The code uses standard features (Web Workers, `OffscreenCanvas`,
`createImageBitmap`, WebAssembly) and has a workaround for the canvas size limit on iPhones, but **Firefox, Safari and phones
and tablets have not been tested**. If something fails there, please [open an issue](https://github.com/timchurchard/pdftoolsnerd/issues)
with the browser, version and what happened.

## Settings

A few build-time environment variables change the address, sub-path, contact address and optional analytics
([`deploy/config.mjs`](deploy/config.mjs), table in [`docs/SELF-HOSTING.md`](docs/SELF-HOSTING.md#the-settings)). Analytics
(Cloudflare Web Analytics) is **off by default**: a default build contains no third-party script and no third-party host in
its Content-Security-Policy. The official site is built with its own address; see the privacy page on the live site for what
that build does.

## Official site

pdftoolsnerd.com is deployed from this repository to Cloudflare Workers (static assets) by
`.github/workflows/deploy-cloudflare.yml`, using repository secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`,
`PUBLIC_SITE_URL`, `PUBLIC_CF_BEACON_TOKEN`). The official build turns on Cloudflare Web Analytics, so its files differ from a
release's `SHA256SUMS` by that script and its CSP entry; the privacy page on the site says which kind of build it is. Every
tagged release is built without analytics, so you can compare it with your own build.

## How it is built

Astro (static output), TypeScript, [pdf-lib](https://github.com/Hopding/pdf-lib) to rebuild PDFs,
[pdf.js](https://github.com/mozilla/pdf.js) to read and render them, and [fflate](https://github.com/101arrowz/fflate) to zip
multi-file downloads. Three runtime dependencies. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Contributing

Bug reports, wording fixes and new tools are welcome: see [`CONTRIBUTING.md`](CONTRIBUTING.md). One rule is non-negotiable:
**nothing in this project may send a user's file, or anything derived from it, over a network.** Security problems go to
[`SECURITY.md`](SECURITY.md), not a public issue.

## Licence

- **Code:** [MIT](LICENSE).
- **Artwork** (the raccoon mascot, favicons, share card): [CC BY-NC 4.0](LICENSE-ART.md), not part of the MIT licence. If you
  publish your own modified version, replace the mascot and the name so nobody mistakes it for pdftoolsnerd.com (`pnpm make-assets`
  rebuilds the generated files from `assets/brand/`).
- **Third-party software:** [`THIRD-PARTY-LICENSES.md`](THIRD-PARTY-LICENSES.md). pdf-lib and fflate are MIT, pdf.js is Apache-2.0
  (its fonts, character maps and decoders are copied into `public/pdfjs/` with their own licence files).
