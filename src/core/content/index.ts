import type { PdfToolsContent } from "./types";
import { en } from "./en";

/** Only English is registered. Add a locale by writing content/<locale>.ts with the same shape and listing it here. */
export const PDFTOOLS_LOCALES = ["en"] as const;
export type PdfToolsLocale = (typeof PDFTOOLS_LOCALES)[number];
export const DEFAULT_PDFTOOLS_LOCALE: PdfToolsLocale = "en";

const CONTENT: Record<PdfToolsLocale, PdfToolsContent> = { en };

export const pdftoolsContent = (locale: string = DEFAULT_PDFTOOLS_LOCALE): PdfToolsContent =>
  CONTENT[locale as PdfToolsLocale] ?? CONTENT[DEFAULT_PDFTOOLS_LOCALE];

export * from "./types";
