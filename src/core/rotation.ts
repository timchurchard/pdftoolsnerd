// Page rotation maths: quarter turns only, normalised to 0, 90, 180 or 270. Pure, no DOM.

export type Rotation = 0 | 90 | 180 | 270;

export type RotationResult =
  | { ok: true; degrees: Rotation }
  | { ok: false; error: string };

/** True only for whole multiples of 90 (including negatives such as -90). */
export function isQuarterTurn(degrees: number): boolean {
  return Number.isFinite(degrees) && Number.isInteger(degrees) && degrees % 90 === 0;
}

/** Fold any quarter turn (including negatives) into 0, 90, 180 or 270. `null` when it isn't a quarter turn. */
export function normalizeRotation(degrees: number): Rotation | null {
  if (!isQuarterTurn(degrees)) return null;
  return (((degrees % 360) + 360) % 360) as Rotation;
}

/** Add a turn to a page's existing rotation (both must be quarter turns) and normalise the result. */
export function addRotation(current: number, delta: number): RotationResult {
  if (!isQuarterTurn(current)) {
    return { ok: false, error: `The page is already turned ${current}°, which isn't a quarter turn` };
  }
  if (!isQuarterTurn(delta)) {
    return { ok: false, error: "Pages can only be turned in quarter turns: 90, 180 or 270 degrees" };
  }
  return { ok: true, degrees: normalizeRotation(current + delta)! };
}
