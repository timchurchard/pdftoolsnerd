// Build-time settings, all read from environment variables so a self-hosted build can change them without editing
// code. Used by astro.config.mjs (as process.env) and by src/site.ts (as import.meta.env). Every variable is optional;
// the defaults describe the official site, pdftoolsnerd.com.
//
//   PUBLIC_SITE_URL       Where the site will be served, as an origin: https://pdf.example.com (no path).
//                         Used for canonical URLs, the sitemap, share cards and robots.txt.
//   PUBLIC_BASE_PATH      Sub-path to serve it from: /pdf-tools (default: the root, "/").
//   PUBLIC_CONTACT_EMAIL  Address shown in the footer and on the contact page. Set it to an empty string to show none
//                         (the pages point to the project's issue tracker instead).
//   PUBLIC_REPO_URL       Where "View the source" points (default: this project on GitHub).
//   PUBLIC_CF_BEACON_TOKEN  Cloudflare Web Analytics token. Unset (the default) means no analytics and no third-party host.

export const OFFICIAL_URL = "https://pdftoolsnerd.com";
export const OFFICIAL_EMAIL = "admin@pdftoolsnerd.com";
export const OFFICIAL_REPO = "https://github.com/timchurchard/pdftoolsnerd";

/** @param {Record<string, string | undefined>} env */
export function siteConfig(env) {
  const rawUrl = (env.PUBLIC_SITE_URL ?? "").trim() || OFFICIAL_URL;
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error(`PUBLIC_SITE_URL must be a full URL such as https://pdf.example.com, got "${rawUrl}"`);
  }
  if (!/^https?:$/.test(url.protocol)) throw new Error(`PUBLIC_SITE_URL must start with http:// or https://, got "${rawUrl}"`);
  if (url.pathname !== "/" || url.search || url.hash) {
    throw new Error(`PUBLIC_SITE_URL is the origin only (${url.origin}); put the sub-path in PUBLIC_BASE_PATH, got "${rawUrl}"`);
  }

  const rawBase = (env.PUBLIC_BASE_PATH ?? "").trim();
  if (rawBase && !/^\/?[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*\/?$/.test(rawBase.replace(/^\/+$/, "")) && rawBase !== "/") {
    throw new Error(`PUBLIC_BASE_PATH must look like /pdf-tools (letters, digits, - . _ ~ and / only), got "${rawBase}"`);
  }
  const base = rawBase === "" || rawBase === "/" ? "" : `/${rawBase.replace(/^\/+|\/+$/g, "")}`;

  const contactRaw = env.PUBLIC_CONTACT_EMAIL;
  const contactEmail = contactRaw === undefined ? OFFICIAL_EMAIL : contactRaw.trim();
  if (contactEmail && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(contactEmail)) {
    throw new Error(`PUBLIC_CONTACT_EMAIL must be an email address (or empty for none), got "${contactEmail}"`);
  }

  const repoUrl = (env.PUBLIC_REPO_URL ?? "").trim().replace(/\/+$/, "") || OFFICIAL_REPO;
  const beaconToken = (env.PUBLIC_CF_BEACON_TOKEN ?? "").trim();
  return {
    /** https://pdf.example.com (no trailing slash, no path) */
    origin: url.origin,
    domain: url.host,
    /** "" for the root, otherwise "/sub-path" (no trailing slash) */
    base,
    /** "" if there is none */
    contactEmail,
    repoUrl,
    beaconToken,
    isOfficial: url.origin === OFFICIAL_URL && base === "",
  };
}
