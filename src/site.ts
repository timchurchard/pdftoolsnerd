// Site-wide settings. Almost everything comes from build-time environment variables (see deploy/config.mjs for the
// list and the defaults, which describe the official site, pdftoolsnerd.com).
import { siteConfig } from "../deploy/config.mjs";

const cfg = siteConfig(import.meta.env as Record<string, string | undefined>);
const [emailUser = "", emailDomain = ""] = cfg.contactEmail.split("@");

export const SITE = {
  name: "PDF Tools Nerd",
  /** https://pdftoolsnerd.com, or your own origin (PUBLIC_SITE_URL) */
  origin: cfg.origin,
  domain: cfg.domain,
  /** "" or "/sub-path" (PUBLIC_BASE_PATH) */
  base: cfg.base,
  /** The contact address, or "" for none (PUBLIC_CONTACT_EMAIL) */
  contactEmail: cfg.contactEmail,
  emailUser,
  emailDomain,
  /** Source code and issue tracker */
  repoUrl: cfg.repoUrl,
  issuesUrl: `${cfg.repoUrl}/issues`,
  selfHostUrl: `${cfg.repoUrl}/blob/main/docs/SELF-HOSTING.md`,
  licenceName: "MIT",
  // Cloudflare Web Analytics beacon token, set at build time with PUBLIC_CF_BEACON_TOKEN. Off by default: with no
  // token the built site contains no third-party script, and the CSP in deploy/headers.mjs has no analytics host.
  // The token is public (it appears in the page HTML). The privacy policy adjusts automatically.
  cfBeaconToken: cfg.beaconToken,
  // Date shown on the privacy policy (ISO, YYYY-MM-DD). Update when the policy changes.
  privacyUpdated: "2026-11-29",
} as const;
