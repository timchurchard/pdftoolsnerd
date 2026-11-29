# Security policy

PDF Tools Nerd's main promise is that your files are processed in your browser and never leave your device. A way to break
that promise, or any other security problem, is exactly what we want to hear about.

## Reporting a vulnerability

Please **don't open a public issue** for a security problem. Use either of these:

- GitHub's private reporting: the **Security** tab of this repository, then **Report a vulnerability**.
- Email **admin@pdftoolsnerd.com** (the same address as `/.well-known/security.txt` on the site).

Useful things to include: what you found, the page or file involved, steps to reproduce it, and the browser and version.
This is a one-person project, so there is no promised response time. I will read every report, say if I can reproduce it, and
tell you when it's fixed. Please give a reasonable time to fix it before telling anyone else.

## What counts

Especially interesting:

- any way a file's contents, name or metadata reach a server, another site, or a third party;
- a way to run script in the page from a crafted PDF or image (cross-site scripting);
- a hole in the Content-Security-Policy (`deploy/headers.mjs`) or the checks that guard it;
- a build or release that doesn't match the source.

Not in scope: bugs that need an attacker who already controls your browser or machine, problems in a browser or in
dependencies that are already publicly known and not exploitable here (these go to Dependabot), or the behaviour of a
website you run yourself with different headers.

## Supported versions

The latest release and the `main` branch. The official site runs a recent build of `main`.
