// Site-wide settings for pdftoolsnerd.com.
export const SITE = {
  name: "PDF Tools Nerd",
  domain: "pdftoolsnerd.com",
  // Forwarded to a private inbox with Cloudflare Email Routing (see README).
  emailUser: "admin",
  // Cloudflare Web Analytics beacon token, set at build time with PUBLIC_CF_BEACON_TOKEN. Off by default: with no
  // token the built site contains no third-party script, and the CSP in deploy/headers.mjs has no analytics host.
  // The token is public (it appears in the page HTML). The privacy policy adjusts automatically.
  cfBeaconToken: (import.meta.env.PUBLIC_CF_BEACON_TOKEN as string | undefined) ?? "",
  // Date shown on the privacy policy (ISO, YYYY-MM-DD). Update when the policy changes.
  privacyUpdated: "2026-11-29",
} as const;
