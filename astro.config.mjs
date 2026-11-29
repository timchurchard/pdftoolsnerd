import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  // Used for canonical URLs, Open Graph URLs and the sitemap.
  site: "https://pdftoolsnerd.com",
  output: "static",
  integrations: [sitemap()],
});
