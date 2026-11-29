import { describe, expect, it } from "vitest";
import { baseName, extensionOf, pageFileName, stripFolder, uniqueNames, withSuffix, zipFileName } from "./filenames";

describe("uniqueNames", () => {
  it("leaves a list of different names alone", () => {
    expect(uniqueNames(["a.jpg", "b.jpg"])).toEqual(["a.jpg", "b.jpg"]);
    expect(uniqueNames([])).toEqual([]);
  });

  it("numbers the repeats and keeps the first", () => {
    expect(uniqueNames(["a.jpg", "a.jpg", "a.jpg"])).toEqual(["a.jpg", "a-2.jpg", "a-3.jpg"]);
  });

  it("treats names that differ only by case as the same", () => {
    expect(uniqueNames(["Photo.JPG", "photo.jpg"])).toEqual(["Photo.JPG", "photo-2.jpg"]);
  });

  it("never renames a file onto a name another file already has", () => {
    expect(uniqueNames(["a.jpg", "a.jpg", "a-2.jpg"])).toEqual(["a.jpg", "a-3.jpg", "a-2.jpg"]);
  });

  it("copes with names that have no extension or only a leading dot", () => {
    expect(uniqueNames(["notes", "notes"])).toEqual(["notes", "notes-2"]);
    expect(uniqueNames([".hidden", ".hidden"])).toEqual([".hidden", ".hidden-2"]);
  });
});

describe("file names", () => {
  it("takes the base name", () => {
    expect(baseName("report.pdf")).toBe("report");
    expect(baseName("scan.v2.png")).toBe("scan.v2");
    expect(baseName("notes")).toBe("notes");
    expect(baseName(".pdf")).toBe("");
    expect(baseName("")).toBe("");
  });

  it("ignores folders, including path tricks", () => {
    expect(stripFolder("docs/report.pdf")).toBe("report.pdf");
    expect(baseName("evil/../x.pdf")).toBe("x");
    expect(baseName("C:\\Users\\tc\\photo.jpg")).toBe("photo");
  });

  it("keeps unusual characters", () => {
    expect(baseName("résumé final (2).pdf")).toBe("résumé final (2)");
    expect(baseName("my report #1 — draft.pdf")).toBe("my report #1 — draft");
  });

  it("knows the extension, lowercased", () => {
    expect(extensionOf("report.pdf")).toBe("pdf");
    expect(extensionOf("photo.JPG")).toBe("jpg");
    expect(extensionOf("notes")).toBe("");
  });

  it("names a single page after its source", () => {
    expect(pageFileName("report.pdf", 3, "png")).toBe("report-page-3.png");
    expect(pageFileName("résumé final (2).pdf", 1, "PNG")).toBe("résumé final (2)-page-1.png");
    expect(pageFileName("a/b.tar.gz", 2, "png")).toBe("b.tar-page-2.png");
    expect(pageFileName("noext", 2, ".png")).toBe("noext-page-2.png");
    expect(pageFileName(".pdf", 1, "png")).toBe("file-page-1.png");
  });

  it("suffixes a merged or resized file and keeps its extension", () => {
    expect(withSuffix("report.pdf", "-merged")).toBe("report-merged.pdf");
    expect(withSuffix("photo.jpg", "-resized")).toBe("photo-resized.jpg");
    expect(withSuffix("notes", "-small")).toBe("notes-small.pdf");
    expect(withSuffix("", "-merged")).toBe("file-merged.pdf");
  });

  it("names a zip of pages", () => {
    expect(zipFileName("report.pdf")).toBe("report-pages.zip");
    expect(zipFileName("report-page-3.png")).toBe("report-pages.zip");
    expect(zipFileName("holiday pics.pdf")).toBe("holiday pics-pages.zip");
  });
});
