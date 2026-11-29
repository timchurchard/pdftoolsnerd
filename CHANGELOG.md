# Changelog

Notable changes to PDF Tools Nerd. This project uses [Semantic Versioning](https://semver.org); versions are git tags (`v0.1.0`),
and each tag's GitHub release carries the built site, its `SHA256SUMS` and the Docker image.

## [Unreleased]

First public version. The site (pdftoolsnerd.com) existed before this repository; this is its open-source release.

### Added
- 20 tools: merge, split, rotate, delete pages, compress and convert PDFs to images; images to PDF; convert, resize, compress,
  rotate and crop images. Everything runs in the browser.
- Self-hosting: a Docker image (nginx, non-root), `docker-compose.yml`, generated header files for Cloudflare, nginx, Caddy and
  Apache, `PUBLIC_SITE_URL` and `PUBLIC_BASE_PATH` build settings, and `docs/SELF-HOSTING.md`.
- Ways to check the privacy claim: `docs/VERIFY-PRIVACY.md`, a "how to check for yourself" privacy page, a no-network source test, a
  built-files test, and an end-to-end run that works with the network off and asserts nothing is ever sent.
- Repeatable builds, `SHA256SUMS` and a release workflow.

### Changed
- pdf.js upgraded to 6.5.438 (fixes GHSA-hq66-cqwq-w95j, arbitrary script execution from a malicious PDF when pdf.js's
  scripting is on) and scripting is switched off explicitly. The scripting engine was never shipped.
- Cloudflare Web Analytics is now opt-in (`PUBLIC_CF_BEACON_TOKEN`). A default build has no third-party script and no
  third-party host in its Content-Security-Policy.
- The Content-Security-Policy and caching rules are generated from one source (`deploy/headers.mjs`).
- The footer no longer lists other sites.
