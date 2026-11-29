import { describe, expect, it } from "vitest";
import { autoOrientation, imagePlacement, MARGIN_POINTS, PAGE_SIZE_POINTS } from "./layout";

const place = (overrides: Partial<Parameters<typeof imagePlacement>[0]>) =>
  imagePlacement({
    imageWidth: 1000,
    imageHeight: 1000,
    pageSize: { kind: "a4" },
    orientation: "auto",
    margin: "none",
    fit: "fit",
    ...overrides,
  });

describe("image-to-PDF layout", () => {
  it("centres a square image on a portrait A4 page", () => {
    const p = place({});
    expect(p.pageWidth).toBe(PAGE_SIZE_POINTS.a4.width);
    expect(p.pageHeight).toBe(PAGE_SIZE_POINTS.a4.height);
    expect(p).toMatchObject({ x: 0, y: 123, width: 595, height: 595 });
  });

  it("turns the page for a very wide image", () => {
    const p = place({ imageWidth: 2000, imageHeight: 1000 });
    expect(p.pageWidth).toBe(PAGE_SIZE_POINTS.a4.height);
    expect(p.pageHeight).toBe(PAGE_SIZE_POINTS.a4.width);
    expect(p).toMatchObject({ x: 0, y: 87, width: 842, height: 421 });
  });

  it("keeps portrait for a very tall image and centres it", () => {
    const p = place({ imageWidth: 100, imageHeight: 2000 });
    expect(p.pageWidth).toBe(PAGE_SIZE_POINTS.a4.width);
    expect(p).toMatchObject({ x: 277, y: 0, width: 42, height: 842 });
  });

  it("respects margins", () => {
    const p = place({ imageWidth: 4000, imageHeight: 3000, orientation: "portrait", margin: "small" });
    const m = MARGIN_POINTS.small;
    expect(p.x).toBe(m);
    expect(p.width).toBe(559);
    expect(p.y).toBe(211);
    expect(p.height).toBe(419);
  });

  it("fill covers the page and lets the overflow crop", () => {
    const p = place({ fit: "fill" });
    expect(p).toMatchObject({ x: -123, y: 0, width: 842, height: 842 });
  });

  it("makes the page the image's own size", () => {
    const p = place({ imageWidth: 800, imageHeight: 600, pageSize: { kind: "fit" } });
    expect(p).toMatchObject({ pageWidth: 800, pageHeight: 600, x: 0, y: 0, width: 800, height: 600 });
  });

  it("handles an extreme panorama on its own page", () => {
    const p = place({ imageWidth: 10000, imageHeight: 100, pageSize: { kind: "fit" } });
    expect(p).toMatchObject({ pageWidth: 10000, pageHeight: 100, width: 10000, height: 100 });
  });

  it("forces landscape on a fit-to-image page", () => {
    const p = place({ imageWidth: 600, imageHeight: 800, pageSize: { kind: "fit" }, orientation: "landscape" });
    expect(p).toMatchObject({ pageWidth: 800, pageHeight: 600, x: 175, y: 0, width: 450, height: 600 });
  });

  it("uses letter size when asked", () => {
    const p = place({ imageWidth: 612, imageHeight: 792, pageSize: { kind: "letter" } });
    expect(p).toMatchObject({ pageWidth: 612, pageHeight: 792, x: 0, y: 0, width: 612, height: 792 });
  });

  it("uses a custom page size with big margins", () => {
    const p = place({
      imageWidth: 1000,
      imageHeight: 500,
      pageSize: { kind: "custom", width: 500, height: 400 },
      margin: "big",
    });
    const m = MARGIN_POINTS.big;
    expect(p).toMatchObject({ pageWidth: 500, pageHeight: 400, x: m, y: 93, width: 428, height: 214 });
  });

  it("picks orientation to match the image", () => {
    expect(autoOrientation(3000, 1000)).toBe("landscape");
    expect(autoOrientation(1000, 3000)).toBe("portrait");
    expect(autoOrientation(100, 100)).toBe("portrait");
  });
});
