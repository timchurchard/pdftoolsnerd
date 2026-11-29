// Run inside the Docker build, after `pnpm build`. Lays out what the nginx image needs under /out:
//   /out/html          the built site, moved under the sub-path if PUBLIC_BASE_PATH is set
//   /out/default.conf  deploy/nginx.conf.template with the sub-path filled in
//   /out/pdftoolsnerd-headers.conf  the generated nginx-headers.conf from dist/
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { siteConfig } from "./config.mjs";

const { base } = siteConfig(process.env);
await mkdir(`/out/html${base}`, { recursive: true });
await cp("dist", `/out/html${base}`, { recursive: true });
const template = await readFile(new URL("./nginx.conf.template", import.meta.url), "utf8");
const redirect = base ? `\n    location = / {\n        return 302 ${base}/;\n    }\n` : "";
await writeFile("/out/default.conf", template.replaceAll("@ROOT_REDIRECT@", redirect).replaceAll("@BASE@", base));
await cp("dist/nginx-headers.conf", "/out/pdftoolsnerd-headers.conf");
console.log(`laid out the image: site at "${base || "/"}"`);
