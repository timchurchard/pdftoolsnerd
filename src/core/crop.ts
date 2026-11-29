// Crop rectangle maths: a crop given as pixels in from each edge, clamped and checked.
// Pure, no DOM. Coordinates are pixel-space, matching the canvas the caller draws to.

export type CropRectResult =
  | { ok: true; x: number; y: number; width: number; height: number }
  | { ok: false; error: string };

/**
 * Turn edge insets into a crop rectangle: left/top/right/bottom are pixels trimmed from each edge.
 * Insets are clamped so the crop always stays inside the image and is at least one pixel.
 */
export function cropRect(
  width: number,
  height: number,
  insets: { left?: number; top?: number; right?: number; bottom?: number },
): CropRectResult {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    return { ok: false, error: "The image has no size to crop" };
  }
  const maxW = Math.floor(width);
  const maxH = Math.floor(height);
  const left = Math.max(0, Math.min(Math.floor(insets.left ?? 0), maxW - 1));
  const right = Math.max(0, Math.min(Math.floor(insets.right ?? 0), maxW - 1));
  const top = Math.max(0, Math.min(Math.floor(insets.top ?? 0), maxH - 1));
  const bottom = Math.max(0, Math.min(Math.floor(insets.bottom ?? 0), maxH - 1));
  const w = maxW - left - right;
  const h = maxH - top - bottom;
  if (w < 1 || h < 1) {
    return { ok: false, error: "The crop takes the whole image away — cut less from the edges" };
  }
  return { ok: true, x: left, y: top, width: w, height: h };
}

/**
 * The insets that select a free rectangle on the image (used by the crop tool's drag box).
 * The rectangle is clamped to the image first.
 */
export function insetsForRect(
  width: number,
  height: number,
  rect: { x: number; y: number; width: number; height: number },
): { left: number; top: number; right: number; bottom: number } {
  const x = Math.max(0, Math.min(Math.round(rect.x), Math.floor(width)));
  const y = Math.max(0, Math.min(Math.round(rect.y), Math.floor(height)));
  const w = Math.max(1, Math.min(Math.round(rect.width), Math.floor(width) - x));
  const h = Math.max(1, Math.min(Math.round(rect.height), Math.floor(height) - y));
  return { left: x, top: y, right: Math.floor(width) - x - w, bottom: Math.floor(height) - y - h };
}
