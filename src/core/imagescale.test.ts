import { describe, expect, it } from "vitest";
import { IOS_CANVAS_PIXEL_LIMIT, scaleImage } from "./imagescale";

describe("image scaling", () => {
  it("fits within a max width and keeps the aspect ratio", () => {
    expect(scaleImage(4000, 3000, { maxWidth: 1920 })).toEqual({ width: 1920, height: 1440 });
  });

  it("fits within a max height too", () => {
    expect(scaleImage(4000, 3000, { maxHeight: 1000 })).toEqual({ width: 1333, height: 1000 });
    expect(scaleImage(4000, 3000, { maxWidth: 1920, maxHeight: 1000 })).toEqual({ width: 1333, height: 1000 });
  });

  it("never stretches a smaller image up", () => {
    expect(scaleImage(800, 600, { maxWidth: 1920, maxHeight: 1080 })).toEqual({ width: 800, height: 600 });
  });

  it("scales by percentage", () => {
    expect(scaleImage(4000, 3000, { percent: 50 })).toEqual({ width: 2000, height: 1500 });
    expect(scaleImage(4000, 3000, { percent: 100 })).toEqual({ width: 4000, height: 3000 });
  });

  it("caps the pixel count for canvas limits", () => {
    expect(scaleImage(3000, 2000, { maxPixels: IOS_CANVAS_PIXEL_LIMIT })).toEqual({ width: 3000, height: 2000 });
    expect(scaleImage(8000, 6000, { maxPixels: IOS_CANVAS_PIXEL_LIMIT })).toEqual({ width: 4729, height: 3547 });
    const out = scaleImage(8000, 6000, { maxPixels: IOS_CANVAS_PIXEL_LIMIT });
    expect(out.width * out.height).toBeLessThanOrEqual(IOS_CANVAS_PIXEL_LIMIT);
  });

  it("caps an enlarged image back under the limit", () => {
    const out = scaleImage(3000, 2000, { percent: 200, maxPixels: IOS_CANVAS_PIXEL_LIMIT });
    expect(out).toEqual({ width: 5016, height: 3344 });
    expect(out.width * out.height).toBeLessThanOrEqual(IOS_CANVAS_PIXEL_LIMIT);
  });

  it("never returns less than one pixel", () => {
    expect(scaleImage(3, 3, { percent: 1 })).toEqual({ width: 1, height: 1 });
  });

  it("leaves a small image alone with no limits", () => {
    expect(scaleImage(10, 10)).toEqual({ width: 10, height: 10 });
  });
});
