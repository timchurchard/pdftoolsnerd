// Everything that needs to know the site might be served from a sub-path (PUBLIC_BASE_PATH, see deploy/config.mjs).
// Astro gives the base as import.meta.env.BASE_URL: "/" at the root, "/pdf-tools" or "/pdf-tools/" under a sub-path.
// This module also runs in the browser bundle (for the pdf.js file locations), where Vite fills the same value in.
export const BASE: string = (import.meta.env.BASE_URL ?? "/").replace(/\/+$/, "");

/** "/favicon-32.png" -> "/pdf-tools/favicon-32.png" (unchanged at the root). */
export const withBase = (path: string): string => `${BASE}${path}`;

/**
 * Our own wording contains links like href="/privacy/". Under a sub-path they need the base put in front.
 * Only links that start with a single slash are touched; the wording is our own HTML, never user input.
 */
export const linkify = (html: string): string => (BASE ? html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${BASE}/`) : html);
