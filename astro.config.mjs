import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { siteConfig } from "./deploy/config.mjs";
import { renderAll } from "./deploy/headers.mjs";

const cfg = siteConfig(process.env);

// After the pages are built, writes the files that depend on how the site is deployed into dist/:
//   _headers, nginx-headers.conf, Caddyfile.headers, apache-headers.conf   from the one source in deploy/headers.mjs (CSP mentions Cloudflare
//                                                      Web Analytics only if a beacon token is set for this build)
//   robots.txt, .well-known/security.txt             from PUBLIC_SITE_URL and PUBLIC_CONTACT_EMAIL
//   BingSiteAuth.xml                                 the official site's Bing verification file, official build only
// robots.txt and .well-known/ only work at the root of a domain: under a sub-path, copy them to the domain root yourself.
function deployFiles() {
  return {
    name: "deploy-files",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const out = fileURLToPath(dir);
        await mkdir(join(out, ".well-known"), { recursive: true });
        const files = renderAll({ beacon: Boolean(cfg.beaconToken), base: cfg.base });
        for (const [name, text] of Object.entries(files)) await writeFile(join(out, name), text);

        await writeFile(join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${cfg.origin}${cfg.base}/sitemap-index.xml\n`);

        if (cfg.contactEmail) {
          // Expires is a year after the build, or after SOURCE_DATE_EPOCH when that is set, so builds stay repeatable.
          const epoch = process.env.SOURCE_DATE_EPOCH;
          const built = epoch ? new Date(Number(epoch) * 1000) : new Date();
          const expires = new Date(Date.UTC(built.getUTCFullYear() + 1, built.getUTCMonth(), built.getUTCDate())).toISOString();
          await writeFile(
            join(out, ".well-known", "security.txt"),
            [
              "# If you find a security problem with this site, please tell us using the contact below.",
              "# Please give us a reasonable time to fix it before telling anyone else. Thank you.",
              `Contact: mailto:${cfg.contactEmail}`,
              `Policy: ${cfg.repoUrl}/security/policy`,
              `Expires: ${expires}`,
              "Preferred-Languages: en",
              `Canonical: ${cfg.origin}/.well-known/security.txt`,
              "",
            ].join("\n"),
          );
        }
        if (cfg.isOfficial) await copyFile(new URL("./deploy/BingSiteAuth.xml", import.meta.url), join(out, "BingSiteAuth.xml"));
      },
    },
  };
}

export default defineConfig({
  // Used for canonical URLs, Open Graph URLs and the sitemap. PUBLIC_SITE_URL / PUBLIC_BASE_PATH: see deploy/config.mjs.
  site: cfg.origin,
  base: cfg.base || "/",
  output: "static",
  integrations: [sitemap(), deployFiles()],
});
