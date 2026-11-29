# Self-hosting PDF Tools Nerd

The site is **plain static files**: HTML, JavaScript, a few images and the pdf.js support files. There is no server-side
code, no database and nothing to configure at run time. Every tool runs in the visitor's browser, so your server never sees
a PDF. That is why self-hosting takes minutes, and why you can run it on an intranet with no internet access.

Pick the way that suits you:

1. [Docker](#1-docker) (quickest)
2. [Copy the files to any web server](#2-copy-the-files-to-a-web-server) (nginx, Caddy, Apache, Netlify, Cloudflare, GitHub Pages ...)
3. [Build it yourself](#3-build-it-yourself-and-change-the-settings), if you want your own domain in the page addresses, a sub-path or no contact address

Everything in this guide that says "tested" was run against the real thing (see [what has been tested](#what-has-been-tested)).

## 1. Docker

```sh
docker run --rm -p 8080:8080 ghcr.io/timchurchard/pdftoolsnerd:latest
```

Open <http://localhost:8080>. The image is a small nginx serving the built files, runs as a non-root user (uid 101), listens
on port 8080 and needs no writable disk. With Docker Compose, use the [`docker-compose.yml`](../docker-compose.yml) in this
repository (it also drops all Linux capabilities and makes the filesystem read-only):

```sh
docker compose up -d
```

For a real domain, put your own HTTPS reverse proxy (Caddy, Traefik, nginx, a cloud load balancer) in front of port 8080.

The pre-built image has the official site's address in its canonical links and sitemap and the project's contact address in
the footer. If you want yours instead, build the image yourself with build arguments:

```sh
docker build -t pdftoolsnerd \
  --build-arg PUBLIC_SITE_URL=https://pdf.example.com \
  --build-arg PUBLIC_CONTACT_EMAIL=help@example.com .
docker run --rm -p 8080:8080 pdftoolsnerd
```

The [settings table](#the-settings) lists every argument.

## 2. Copy the files to a web server

Download `pdftoolsnerd-<version>-dist.zip` from the [releases page](https://github.com/timchurchard/pdftoolsnerd/releases)
(or build it, see below) and unzip it into your web root. It contains the whole site, plus ready-made header configuration
for each kind of server (`_headers`, `nginx-headers.conf`, `Caddyfile.headers`, `apache-headers.conf`), all generated from
one source so they enforce the same policy.

**The headers matter for two reasons.** The `Content-Security-Policy` is what makes the browser refuse to let the page talk
to any other server. The caching rule for `/_astro/*` ("immutable") is what lets the tools keep working with the network off
after the first load, because the browser doesn't need to ask the server whether the files changed. The site works without
them (a plain `python3 -m http.server` works), but you lose both.

### nginx

```nginx
server {
    listen 80;
    server_name pdf.example.com;
    root /var/www/pdftoolsnerd;          # the unzipped files
    index index.html;
    include /var/www/pdftoolsnerd/nginx-headers.conf;   # the generated file
    error_page 404 /404.html;
    location / { try_files $uri $uri/ =404; }
}
```

The generated file also sets the MIME type for `.mjs`. Without it, many nginx installs send pdf.js's worker as
`application/octet-stream`, and the browser then refuses to run it (the PDF tools fail while the image tools still work).

### Caddy

```caddyfile
pdf.example.com {
    root * /var/www/pdftoolsnerd
    encode zstd gzip
    import /var/www/pdftoolsnerd/Caddyfile.headers
    file_server
    handle_errors {
        rewrite * /404.html
        file_server
    }
}
```

There is a complete example in [`deploy/Caddyfile`](../deploy/Caddyfile). Caddy gets a certificate for the domain by itself.

### Apache

Enable `mod_headers`, then include the generated file in your `<VirtualHost>` (or copy it into an `.htaccess` file next to
`index.html`):

```apache
Include /var/www/pdftoolsnerd/apache-headers.conf
```

### Cloudflare (Workers or Pages), Netlify

Upload the files. Both read the `_headers` file in the root. Cloudflare's default would be `max-age=0` for the hashed
files; the `_headers` file overrides that.

### GitHub Pages and other hosts that can't set headers

The tools work, but the site is served without the Content-Security-Policy, so [check 3 in `VERIFY-PRIVACY.md`](VERIFY-PRIVACY.md)
doesn't apply, and offline use after the first load depends on the host's caching defaults. GitHub Pages also serves from a
sub-path (`https://you.github.io/repo/`), so read the next two sections.

## 3. Build it yourself and change the settings

You need Node.js (the version in `.nvmrc`; anything from 22.23.4 works with Astro 7.4) and pnpm (`corepack enable` installs the
right one from `package.json`).

```sh
git clone https://github.com/timchurchard/pdftoolsnerd.git
cd pdftoolsnerd
corepack enable
pnpm install --frozen-lockfile
PUBLIC_SITE_URL=https://pdf.example.com pnpm build     # writes dist/
```

### The settings

All are environment variables read at build time. All are optional.

| Variable | Default | What it does |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | `https://pdftoolsnerd.com` | Where the site will be served, as an origin (no path). Used for canonical links, the sitemap, share cards and `robots.txt`. |
| `PUBLIC_BASE_PATH` | none (the root) | A sub-path to serve it from, such as `/pdf-tools`. See below. |
| `PUBLIC_CONTACT_EMAIL` | `admin@pdftoolsnerd.com` | The address in the footer and contact page. **Set it to an empty string for none**: the pages then point to the project's issue tracker and no `security.txt` is written. |
| `PUBLIC_REPO_URL` | this project on GitHub | Where "View the source" and "Report an issue" point. If you fork it, point it at your fork. |
| `PUBLIC_CF_BEACON_TOKEN` | none | Cloudflare Web Analytics. Off by default; setting it adds Cloudflare's script and exactly two Cloudflare hosts to the Content-Security-Policy, and the privacy policy page says so. |
| `SOURCE_DATE_EPOCH` | now | Seconds since 1970. Only the footer's year (and `security.txt`'s expiry) use it. Set it to the commit date for byte-identical builds. |

A wrong value stops the build with a message saying what to fix (for example a `PUBLIC_SITE_URL` that has a path in it).

### Serving from a sub-path

```sh
PUBLIC_SITE_URL=https://example.com PUBLIC_BASE_PATH=/pdf-tools pnpm build
```

Every link, image, script and pdf.js file then lives under `/pdf-tools/`, and the generated header files apply to
`/pdf-tools/_astro/*` and so on. Serve the contents of `dist/` at that path. For nginx, the simplest way is to copy `dist/`
to `<root>/pdf-tools/`. The Docker image does this itself when built with `--build-arg PUBLIC_BASE_PATH=/pdf-tools`, and
redirects `/` to `/pdf-tools/`.

Two files only work at the root of a domain: `robots.txt` and `.well-known/security.txt`. The build still writes them into
`dist/`; copy them to your domain's root if you want them.

### Running it on your own computer

```sh
pnpm preview                       # after pnpm build
# or, with nothing but Python:
python3 -m http.server 8080 -d dist
```

then open <http://localhost:8080>. Opening `dist/index.html` straight from the disk (`file://`) **does not work**: the pages
use root-relative links and module workers, which browsers don't allow from `file://`. Use any local web server.

### On an intranet or air-gapped network

After the build, the site fetches nothing from a CDN or any other host. pdf.js's worker, fonts, character maps and
WebAssembly decoders are files in `dist/`, and `test/dist.test.ts` fails the build if any page or script points at another
origin. Serve it from any machine your users can reach. The build itself needs internet once (to install packages); copy
`dist/` (or the Docker image, with `docker save`) across if the target network has none.

## What has been tested

All of these are in this repository's test commands, and pass as of 2026-11-29:

| What | How |
| --- | --- |
| The built files, served by a throwaway Node server using the generated `_headers` | `pnpm e2e` (62 checks in headless Chrome) |
| The Docker image, run read-only, non-root, all capabilities dropped | `pnpm e2e:docker` (same 62 checks against the container) |
| The Docker image built for a sub-path | `pnpm e2e:docker -- --base /pdf-tools` |
| A build for a sub-path, served from a sub-path | `E2E_BASE_PATH=/pdf-tools pnpm e2e` after building with `PUBLIC_BASE_PATH=/pdf-tools` |
| Caddy 2 with `Caddyfile.headers` | the same e2e run against a Caddy container (by hand, with `E2E_BASE_URL`) |
| Apache 2.4 with `apache-headers.conf` | the same, against an httpd container (by hand) |
| A server that sends no headers at all (`python3 -m http.server`) | the same (by hand) |
| No request to another host, ever, and tools working with the network off | inside `pnpm e2e` |

To point the e2e run at any server of your own: `E2E_BASE_URL=https://pdf.example.com E2E_BASE_PATH=/pdf-tools node e2e/run.mjs`
(it needs Chrome or Chromium; set `CHROME_BIN` if it isn't in a usual place).

**Not tested:** Firefox, Safari, phones and tablets (the e2e run is Chrome only); serving over plain `http://` on a
LAN address rather than `localhost` or `https://` (browsers treat `localhost` and `https` as secure contexts and other `http`
origins as less trusted; nothing here is known to need that, but it hasn't been checked); GitHub Pages, Netlify and
Cloudflare Pages themselves (the files they need are generated, the services weren't run).

## Updating

Pull a newer image or download a newer `dist.zip` and replace the files. Visitors' browsers keep the hashed files they've
already fetched; new page loads pick up the new ones.
