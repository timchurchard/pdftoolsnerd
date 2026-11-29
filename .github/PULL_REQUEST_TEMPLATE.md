## What and why

<!-- One thing per pull request. -->

## Checks

- [ ] `pnpm test`, `pnpm typecheck` (0 errors, 0 warnings) and `pnpm seo` pass
- [ ] `pnpm e2e` passes (needed if tool code, pages or headers changed)
- [ ] Nothing here can send a file, or anything from it, over a network; and no allowlist entry in `test/no-network.test.ts` was added (or it was, and the reason is below)
- [ ] New dependency? Why it's needed, its licence, and `pnpm licenses:update` run
- [ ] Any new claim in wording or docs is backed by a test or a documented check
