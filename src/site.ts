// Site-wide settings for pdftoolsnerd.com.
export const SITE = {
  name: "PDF Tools Nerd",
  domain: "pdftoolsnerd.com",
  // Forwarded to a private inbox with Cloudflare Email Routing (see README).
  emailUser: "admin",
  // Cloudflare Web Analytics beacon token. The token is public (it appears in the page HTML).
  // Leave empty to disable analytics; the privacy policy adjusts automatically.
  cfBeaconToken: "ab2ceff9a3f441078de6450399f33e43",
  // Date shown on the privacy policy (ISO, YYYY-MM-DD). Update when the policy changes.
  privacyUpdated: "2026-11-23",
} as const;
