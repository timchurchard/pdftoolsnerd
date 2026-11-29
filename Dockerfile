# syntax=docker/dockerfile:1
#
# A small nginx image that serves the built site. The site is plain static files; nothing runs on the server side.
#
#   docker build -t pdftoolsnerd .
#   docker run --rm -p 8080:8080 pdftoolsnerd            # then open http://localhost:8080
#
# Build arguments (all optional; see deploy/config.mjs and docs/SELF-HOSTING.md):
#   PUBLIC_SITE_URL, PUBLIC_BASE_PATH, PUBLIC_CONTACT_EMAIL, PUBLIC_REPO_URL, PUBLIC_CF_BEACON_TOKEN, SOURCE_DATE_EPOCH
# The base images are pinned by digest. Dependabot does not update digests in a Dockerfile's FROM lines by tag alone,
# so refresh them with `docker pull` and `docker image inspect` when you update Node (and keep .nvmrc in step).

# ---- build ---------------------------------------------------------------------------------------------------------
FROM node:24.7.0-alpine@sha256:be4d5e92ac68483ec71440bf5934865b4b7fcb93588f17a24d411d15f0204e4f AS build
WORKDIR /src
# The version in package.json ("packageManager") is the one corepack installs.
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# A build argument that is not given stays unset, so the defaults in deploy/config.mjs apply. Passing one as an empty
# string is meaningful (for example PUBLIC_CONTACT_EMAIL= means "show no contact address").
ARG PUBLIC_SITE_URL
ARG PUBLIC_BASE_PATH
ARG PUBLIC_CONTACT_EMAIL
ARG PUBLIC_REPO_URL
ARG PUBLIC_CF_BEACON_TOKEN
ARG SOURCE_DATE_EPOCH
RUN pnpm build && node deploy/docker-layout.mjs

# ---- serve ---------------------------------------------------------------------------------------------------------
# nginx-unprivileged runs as a non-root user (uid 101) and listens on 8080.
FROM nginxinc/nginx-unprivileged:1.29-alpine@sha256:0c79d56aee561a1d81c63f00eee5fb5fe29279560cdc55e91425133104c7fbe6
COPY --from=build /out/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /out/pdftoolsnerd-headers.conf /etc/nginx/pdftoolsnerd-headers.conf
COPY --from=build /out/html /usr/share/nginx/site
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
