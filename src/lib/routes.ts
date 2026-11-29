// URL rules (including any sub-path the site is served from, see url.ts) and the list of tool pages this build ships. English lives at the site root; another language would
// live under /<locale>/ (none registered yet).
import { pdftoolsContent, type HubId } from "../core/index";
import { BASE } from "./url";

export type FixedId = "about" | "privacy" | "contact";

const prefix = (locale: string): string => BASE + (locale === "en" ? "" : `/${locale}`);

export const homePath = (locale = "en"): string => `${prefix(locale)}/`;
export const fixedPath = (id: FixedId, locale = "en"): string => `${prefix(locale)}/${id}/`;
export const toolPath = (toolId: string, locale = "en"): string => `${prefix(locale)}/${toolId}/`;
export const hubPath = (hub: HubId, locale = "en"): string => `${prefix(locale)}/${hub}/`;

/** Tool pages shipped by this build. */
export const LIVE_TOOL_IDS = [
  "jpg-to-pdf",
  "png-to-pdf",
  "image-to-pdf",
  "pdf-to-jpg",
  "pdf-to-png",
  "merge-pdf",
  "split-pdf",
  "rotate-pdf",
  "delete-pdf-pages",
  "compress-pdf",
  "png-to-jpg",
  "jpg-to-png",
  "webp-to-jpg",
  "webp-to-png",
  "svg-to-png",
  "image-converter",
  "resize-image",
  "compress-image",
  "rotate-image",
  "crop-image",
] as const;

export const LIVE_HUBS: HubId[] = ["pdf-tools", "image-tools"];

/** Tool ids in live order, for the home page and hub cards (skips anything not built yet). */
export function liveTools(): string[] {
  const content = pdftoolsContent("en");
  return LIVE_TOOL_IDS.filter((id) => content.tools[id]);
}
