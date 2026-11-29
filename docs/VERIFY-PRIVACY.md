# How to check that your files never leave your device

PDF Tools Nerd says that your files are processed in your browser and are never uploaded. You shouldn't have to take
that on trust. These are the checks, from quickest to most thorough, and what each one does and doesn't show.

## 1. Switch the network off (1 minute)

1. Open a tool page, for example <https://pdftoolsnerd.com/merge-pdf/>, with the network on. Wait a few seconds: when the
   page is idle it fetches the tool's own code and pdf.js in the background.
2. Turn Wi-Fi off, or pull the network cable.
3. Use the tool on a file. It works.

An uploading tool can't do that. The test suite checks the same thing in a real browser (`pnpm e2e`, "The tools keep
working with the network off", seven tools).

**Doesn't show:** what the page did while the network was on. For that, use check 2.

**Exception, and it is real:** a few rare PDF features (some Asian-language fonts, and scans stored as JPEG 2000 or JBIG2)
use a small decoder that is fetched from the same site the first time a file needs it, so those need the network once. Your
file is not sent. If an ordinary file fails offline, that is a bug.

## 2. Watch the Network tab (2 minutes)

1. Open the browser's developer tools (F12), go to **Network**, and clear the list.
2. Run a tool on a file.
3. Look at every request. There should be none that carries your file. Click one and look at its **Method**: they are all
   `GET`, with no request body. The only requests are the tool's own code and pdf.js files loading from the same site.

The e2e harness asserts this too: no request in the whole run is anything but a body-less `GET`, and a default build contacts
no host other than itself.

## 3. Read the Content-Security-Policy (2 minutes)

Every page is sent with a `Content-Security-Policy` header, which the browser enforces:

```sh
curl -sI https://pdftoolsnerd.com/ | grep -i content-security-policy
```

In the default build it contains `connect-src 'self'`: the page can only make requests to its own origin, so even a bug (or
a malicious edit) could not send a file to another host while this header is in place. It also has no third-party host in
`script-src`. The policy is written once, in `deploy/headers.mjs`, and `test/headers.test.ts` pins down what it says.

**Doesn't show:** that the *same-origin* server isn't receiving anything. That is what checks 2 and 4 are for.

The official site may be built with Cloudflare Web Analytics switched on (`PUBLIC_CF_BEACON_TOKEN`). If so, its CSP adds
exactly `https://static.cloudflareinsights.com` (script) and `https://cloudflareinsights.com` (connect). The privacy policy
page says which kind of build you're looking at. A default build, including every self-hosted one, has neither.

## 4. Read the source (as long as you like)

The code that touches your files is in `src/lib/` (`pdfops.ts`, `imageops.ts`, `pdftools.worker.ts`) and `src/core/`. Two
things make reading it practical:

- It is small, and has three runtime dependencies: pdf-lib, pdf.js and fflate (`THIRD-PARTY-LICENSES.md`).
- A test (`test/no-network.test.ts`) fails the build if any source file calls `fetch`, `XMLHttpRequest`, `WebSocket`,
  `EventSource`, `navigator.sendBeacon` or `importScripts`, submits a form, or points a `src`/`href` at another site, except
  for a short allowlist in that file with the reason for each entry (today: the opt-in analytics beacon).

## 5. Build it yourself and compare

The build is designed to be repeatable. With the same commit, the same Node version and the lockfile, you get the same
files, byte for byte.

```sh
git clone https://github.com/timchurchard/pdftoolsnerd.git
cd pdftoolsnerd
git checkout v0.1.0                       # the release you want to check
nvm install && nvm use                    # Node version from .nvmrc (24.7.0); or any Node >= 22.23.4
corepack enable                           # pnpm 10.12.1, from package.json
pnpm install --frozen-lockfile
export SOURCE_DATE_EPOCH="$(git log -1 --format=%ct)"   # the footer's year; the release build sets the same
pnpm build                                # no PUBLIC_CF_BEACON_TOKEN: the default build
pnpm --silent sums > my-SHA256SUMS
diff my-SHA256SUMS SHA256SUMS             # SHA256SUMS is attached to the GitHub release
```

No output from `diff` means every file in your `dist/` is identical to the one in the release.

**What has been checked** (2026-11-29, Linux x86-64, Node 24.7.0, pnpm 10.12.1):

- two builds in the same folder give identical output;
- a build from a copy of the source in a different folder, after a fresh `pnpm install --frozen-lockfile`, gives identical output;
- the footer year changes with `SOURCE_DATE_EPOCH` and nothing else does;
- the site files inside the Docker image (built on Alpine Linux, Node 24.7.0) are byte-identical to a local build on Debian
  (259 files, same commit, same `SOURCE_DATE_EPOCH`). The release workflow builds the image the same way.

**What has not been checked:** other operating systems or CPU types, other Node versions (Astro 7.4 refuses anything below
22.23.4, and only 24.7.0 was tried), or a different pnpm version. If your hashes differ, that is worth an issue: say your
OS, Node and pnpm versions, and which files differ.

Note that a match proves the release files come from that commit. It doesn't prove that the site you are visiting serves
those files today: for that, compare the file hashes of what the site serves (`curl -s https://pdftoolsnerd.com/_astro/<file> | sha256sum`)
with `SHA256SUMS`, or use check 6.

## 6. Run your own copy

The output is plain static files, so you can serve them from your own machine or network and never use ours. See
[`SELF-HOSTING.md`](SELF-HOSTING.md): `docker run -p 8080:8080 ghcr.io/timchurchard/pdftoolsnerd` or any web server.

## What none of this covers

- The first page load needs the network, because that's how the page reaches you.
- You are trusting your browser, your operating system and your extensions. An extension that can read every page can read
  your files too.
- A website can change between visits. Checks 1 to 3 look at the copy you loaded; 4 to 6 are what let you be sure of the code.
