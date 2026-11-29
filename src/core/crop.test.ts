import { describe, expect, it } from "vitest";
import { cropRect, insetsForRect } from "./crop";

describe("cropRect", () => {
  it("crops from each edge", () => {
    expect(cropRect(1000, 800, { left: 100, right: 200, top: 50, bottom: 60 })).toEqual({
      ok: true,
      x: 100,
      y: 50,
      width: 700,
      height: 690,
    });
  });

  it("keeps at least one pixel and clamps silly insets", () => {
    expect(cropRect(100, 100, { left: 500, top: -20, right: 0, bottom: 0 })).toEqual({
      ok: true,
      x: 99,
      y: 0,
      width: 1,
      height: 100,
    });
  });

  it("refuses a crop that takes everything", () => {
    const r = cropRect(100, 100, { left: 60, right: 60 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("whole image");
    expect(cropRect(100, 100, { top: 60, bottom: 60, left: 0, right: 0 }).ok).toBe(false);
  });

  it("clamps a single inset to a one-pixel strip rather than failing", () => {
    expect(cropRect(100, 100, { top: 100, bottom: 0, left: 0, right: 0 })).toEqual({
      ok: true,
      x: 0,
      y: 99,
      width: 100,
      height: 1,
    });
  });

  it("refuses an image with no size", () => {
    expect(cropRect(0, 100, {}).ok).toBe(false);
    expect(cropRect(NaN, 100, {}).ok).toBe(false);
  });

  it("rounds insets to whole pixels", () => {
    expect(cropRect(100, 100, { left: 10.7, right: 10.2 })).toEqual({ ok: true, x: 10, y: 0, width: 80, height: 100 });
  });
});

describe("insetsForRect", () => {
  it("turns a rectangle into edge insets", () => {
    expect(insetsForRect(1000, 800, { x: 100, y: 50, width: 700, height: 690 })).toEqual({
      left: 100,
      top: 50,
      right: 200,
      bottom: 60,
    });
  });

  it("clamps a rectangle that runs off the image", () => {
    expect(insetsForRect(100, 100, { x: -20, y: 90, width: 500, height: 500 })).toEqual({
      left: 0,
      top: 90,
      right: 0,
      bottom: 0,
    });
  });

  it("round-trips with cropRect", () => {
    const insets = { left: 12, top: 34, right: 56, bottom: 78 };
    const rect = cropRect(1000, 800, insets);
    if (!rect.ok) throw new Error("expected ok");
    expect(insetsForRect(1000, 800, rect)).toEqual(insets);
  });
});
