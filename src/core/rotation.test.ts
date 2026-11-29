import { describe, expect, it } from "vitest";
import { addRotation, isQuarterTurn, normalizeRotation } from "./rotation";

describe("rotation maths", () => {
  it("normalises quarter turns", () => {
    expect(normalizeRotation(0)).toBe(0);
    expect(normalizeRotation(90)).toBe(90);
    expect(normalizeRotation(180)).toBe(180);
    expect(normalizeRotation(270)).toBe(270);
    expect(normalizeRotation(360)).toBe(0);
    expect(normalizeRotation(450)).toBe(90);
    expect(normalizeRotation(-90)).toBe(270);
    expect(normalizeRotation(-180)).toBe(180);
    expect(normalizeRotation(-270)).toBe(90);
  });

  it("refuses anything that isn't a quarter turn", () => {
    expect(normalizeRotation(45)).toBeNull();
    expect(normalizeRotation(10.5)).toBeNull();
    expect(normalizeRotation(NaN)).toBeNull();
    expect(isQuarterTurn(90)).toBe(true);
    expect(isQuarterTurn(91)).toBe(false);
  });

  it("adds turns to an existing rotation and normalises", () => {
    expect(addRotation(0, 90)).toEqual({ ok: true, degrees: 90 });
    expect(addRotation(90, 90)).toEqual({ ok: true, degrees: 180 });
    expect(addRotation(270, 180)).toEqual({ ok: true, degrees: 90 });
    expect(addRotation(0, 270)).toEqual({ ok: true, degrees: 270 });
    expect(addRotation(180, 270)).toEqual({ ok: true, degrees: 90 });
    expect(addRotation(0, -90)).toEqual({ ok: true, degrees: 270 });
    expect(addRotation(0, 360)).toEqual({ ok: true, degrees: 0 });
  });

  it("refuses non-quarter-turn turns and starting angles in plain words", () => {
    const badDelta = addRotation(90, 45);
    expect(badDelta.ok).toBe(false);
    if (!badDelta.ok) expect(badDelta.error).toContain("quarter turns");

    const badCurrent = addRotation(45, 90);
    expect(badCurrent.ok).toBe(false);
    if (!badCurrent.ok) expect(badCurrent.error).toContain("45");
  });
});
