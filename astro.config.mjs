import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { renderAll } from "./deploy/headers.mjs";

// Writes the host config (_headers, nginx-headers.conf, Caddyfile.headers) into dist/ from the one source in
// deploy/headers.mjs. The CSP only mentions Cloudflare Web Analytics if a beacon token is set for this build.
function hostHeaders() {
  return {
    name: "host-headers",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const out = fileURLToPath(dir);
        await mkdir(out, { recursive: true });
        const files = renderAll({ beacon: Boolean(process.env.PUBLIC_CF_BEACON_TOKEN) });
        for (const [name, text] of Object.entries(files)) await writeFile(join(out, name), text);
      },
    },
  };
}

export default defineConfig({
  // Used for canonical URLs, Open Graph URLs and the sitemap.
  site: "https://pdftoolsnerd.com",
  output: "static",
  integrations: [sitemap(), hostHeaders()],
});
