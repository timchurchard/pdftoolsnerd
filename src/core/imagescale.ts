// Image scaling: fit within limits, percentage resize, and a pixel-count cap for
// browser canvas limits (iOS Safari dies above about 16.7 million pixels).
// Pure maths, no DOM. Output sizes are always whole pixels of at least 1.

/** iOS Safari's practical canvas limit (4096 x 4096). */
export const IOS_CANVAS_PIXEL_LIMIT = 16_777_216;

export interface ScaleLimits {
  /** Fit within this width in pixels (never stretches the image up). */
  maxWidth?: number;
  /** Fit within this height in pixels (never stretches the image up). */
  maxHeight?: number;
  /** Cap the total pixel count, whatever the width and height. */
  maxPixels?: number;
  /** Scale to a percentage of the original size (100 = unchanged, 50 = half, 200 = double). */
  percent?: number;
}

export interface ScaledSize {
  width: number;
  height: number;
}

/** Scale a width and height together, keeping the aspect ratio, under the given limits. */
export function scaleImage(width: number, height: number, limits: ScaleLimits = {}): ScaledSize {
  let w = width;
  let h = height;

  if (limits.percent !== undefined) {
    const p = limits.percent / 100;
    w *= p;
    h *= p;
  }

  // Fit inside the box, but never stretch a smaller image up.
  if (limits.maxWidth !== undefined) {
    const s = Math.min(1, limits.maxWidth / w);
    w *= s;
    h *= s;
  }
  if (limits.maxHeight !== undefined) {
    const s = Math.min(1, limits.maxHeight / h);
    w *= s;
    h *= s;
  }

  let capped = false;
  if (limits.maxPixels !== undefined && w * h > limits.maxPixels) {
    const s = Math.sqrt(limits.maxPixels / (w * h));
    w *= s;
    h *= s;
    capped = true; // round down when capped, so rounding can't push the total back over the limit
  }

  const round = capped ? Math.floor : Math.round;
  return {
    width: Math.max(1, round(w)),
    height: Math.max(1, round(h)),
  };
}
