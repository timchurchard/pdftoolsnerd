// Image-to-PDF page layout: page size, orientation, margins and fit versus fill, all in
// PDF points (1/72 inch). Pure maths, no DOM. The caller guarantees positive image and
// custom page dimensions (the UI constrains them); margins here are never bigger than the page.

export const POINTS_PER_INCH = 72;

/** Standard page sizes in points. */
export const PAGE_SIZE_POINTS = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
} as const;

export type MarginSize = "none" | "small" | "big";

/** Margins in points: none, a quarter inch, half an inch. */
export const MARGIN_POINTS: Record<MarginSize, number> = { none: 0, small: 18, big: 36 };

export type PageSize =
  | { kind: "a4" }
  | { kind: "letter" }
  | { kind: "fit" } // the page takes the image's own size, 1 pixel = 1 point
  | { kind: "custom"; width: number; height: number }; // whole points, portrait dimensions

export type Orientation = "portrait" | "landscape" | "auto";
export type FitMode = "fit" | "fill";

export interface ImagePlacementInput {
  /** Image size in pixels. */
  imageWidth: number;
  imageHeight: number;
  pageSize: PageSize;
  orientation: Orientation;
  margin: MarginSize;
  /** "fit" shows the whole image (letterboxed); "fill" covers the page (overflow is cropped). */
  fit: FitMode;
}

export interface Placement {
  /** Page size in points. */
  pageWidth: number;
  pageHeight: number;
  /** Where to draw the image on the page, in whole points. */
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Work out the page size and where the image sits on it, for an image that has no
 * EXIF rotation of its own (apply EXIF orientation to the pixel size first).
 */
export function imagePlacement(input: ImagePlacementInput): Placement {
  const { imageWidth: iw, imageHeight: ih, pageSize, orientation, margin, fit } = input;

  let baseW: number;
  let baseH: number;
  switch (pageSize.kind) {
    case "a4": baseW = PAGE_SIZE_POINTS.a4.width; baseH = PAGE_SIZE_POINTS.a4.height; break;
    case "letter": baseW = PAGE_SIZE_POINTS.letter.width; baseH = PAGE_SIZE_POINTS.letter.height; break;
    case "fit": baseW = iw; baseH = ih; break;
    case "custom": baseW = pageSize.width; baseH = pageSize.height; break;
  }

  // Portrait or landscape: "auto" turns the page to match the image.
  const landscape = orientation === "landscape" || (orientation === "auto" && iw > ih);
  const pageWidth = landscape && baseW < baseH ? baseH : !landscape && baseW > baseH ? baseH : baseW;
  const pageHeight = landscape && baseW < baseH ? baseW : !landscape && baseW > baseH ? baseW : baseH;

  const m = Math.min(MARGIN_POINTS[margin], pageWidth / 2, pageHeight / 2);
  const areaW = pageWidth - 2 * m;
  const areaH = pageHeight - 2 * m;

  const scale = (fit === "fit" ? Math.min : Math.max)(areaW / iw, areaH / ih);
  const drawW = iw * scale;
  const drawH = ih * scale;

  const round = (n: number): number => Math.round(n);
  return {
    pageWidth,
    pageHeight,
    x: round(m + (areaW - drawW) / 2),
    y: round(m + (areaH - drawH) / 2),
    width: round(drawW),
    height: round(drawH),
  };
}

/** The page orientation "auto" would pick for an image this wide and tall. */
export function autoOrientation(imageWidth: number, imageHeight: number): Orientation {
  return imageWidth > imageHeight ? "landscape" : "portrait";
}
