# Contributing

Thanks for helping. Bug reports, wording fixes, browser-compatibility reports and new tools are all welcome.

## The one rule that is not up for discussion

**Nothing in this project may send a user's file, or anything derived from it (names, sizes, contents, thumbnails), over a
network.** That includes "anonymous" analytics, error reporting, fonts or scripts from a CDN, and telemetry of any kind. The
whole point of the site is that this is checkable. Three automated checks enforce it, and a pull request that needs to weaken
one will be declined unless the reason is exceptional and written down:

- `test/no-network.test.ts`: no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `importScripts`, form
  action, or `src`/`href` to another site in the source. It has an allowlist; each entry carries its reason.
- `test/dist.test.ts`: nothing in the built site loads from another origin.
- `pnpm e2e`: no request in a full run carries a body or goes to another host, and the tools work with the network off.

## Setup

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Node 22.23.4 or newer (`.nvmrc` has the version the project is developed on) and pnpm 10.

## Before you open a pull request

```sh
pnpm test            # unit tests
pnpm typecheck       # 0 errors, 0 warnings
pnpm seo             # builds, then audits the pages: must stay at 0 errors and 0 warnings
pnpm e2e             # needs Chrome or Chromium; set CHROME_BIN if it isn't in a usual place
```

The e2e run takes a minute or two. If you changed the Docker or header files, also run `pnpm e2e:docker` (needs Docker).
If you add or update a dependency, run `pnpm licenses:update` and commit the result, and say what its licence is.

## Style and scope

- Keep changes small and focused. One thing per pull request.
- Keep the dependency list small. The site has three runtime dependencies and every new one is a trust cost: say why it is
  needed, and that its licence is compatible with MIT.
- Put logic that can be pure in `src/core` with a unit test. Put anything that rebuilds a PDF in `src/lib/pdfops.ts`, tested
  with real bytes in `test/pdfops.test.ts`.
- Wording lives in `src/core/content/en.ts`. Keep it plain, with no hype and no claim that a test or a documented check
  doesn't back up. If you add a claim to the site or README, say how it can be checked.
- Don't change behaviour in a pull request that is about something else.

## Adding a tool

1. Write the logic: pure parts in `src/core/` (with a test), PDF-rebuilding parts in `src/lib/pdfops.ts`, image parts in
   `src/lib/imageops.ts`. Add a job type in `src/lib/jobs.ts` and handle it in `src/lib/pdftools.worker.ts` if it runs in the worker.
2. Add the wording to `src/core/content/en.ts` (and the type in `types.ts`): heading, meta description, steps, FAQ, notes.
3. Give the tool a `family` in its content. A tool that fits an existing family (for example another image format for the converter) needs
   nothing more. A new family needs a component in `src/components/` for its options (copy a similar one) and a line for it in
   `src/views/ToolPageView.astro`.
4. Add the tool's id to `LIVE_TOOL_IDS` in `src/lib/routes.ts`.
5. Add a case to `e2e/run.mjs` that uses the tool the way a visitor would, including a bad file.
6. Run the checks above.

## Reporting a bug

Open an [issue](https://github.com/timchurchard/pdftoolsnerd/issues) with the browser and version, the tool, roughly what the
file was (size, pages, where it came from; **don't attach private files**), and what happened. For a security problem, see
[`SECURITY.md`](SECURITY.md) instead.

## Licence

By contributing code you agree it is licensed under the [MIT licence](LICENSE). Artwork contributions would be under
[`LICENSE-ART.md`](LICENSE-ART.md) (CC BY-NC 4.0); please ask before sending any.

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).
