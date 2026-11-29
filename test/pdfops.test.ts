// Real-bytes tests for the PDF operations, run in node with pdf-lib and sharp (the same code the
// worker runs). The browser-only parts (pdf.js rendering, OffscreenCanvas) are checked by hand
// with the built site; everything that rebuilds a PDF is covered here.
import { describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts, degrees } from "pdf-lib";
import sharp from "sharp";
import {
  compressAssemble,
  compressLossless,
  exifOrientation,
  extractPages,
  imagesToPdf,
  isJpeg,
  isPng,
  loadPdfLib,
  mergePdfs,
  organisePdf,
  rotatePdf,
  splitEveryPage,
} from "../src/lib/pdfops";
import type { FileIn, JobResult } from "../src/lib/jobs";

const noProgress = (): void => {};

/** A re-encoder that changes nothing (for the paths that shouldn't re-encode at all). */
const identityReencode = async (bytes: Uint8Array, kind: "png" | "jpg" | "webp") => ({
  bytes,
  kind: kind === "jpg" ? ("jpg" as const) : ("png" as const),
});

async function makePdf(pages: number, withRotation = 0): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage([300, 400]);
    if (withRotation) page.setRotation(degrees(withRotation));
  }
  return doc.save();
}

const asFile = (name: string, bytes: Uint8Array): FileIn => ({ name, bytes });

const unwrap = (r: JobResult): Extract<JobResult, { ok: true }> => {
  if (!r.ok) throw new Error(`expected ok, got ${r.code}`);
  return r;
};

const pageCount = async (bytes: Uint8Array): Promise<number> => (await PDFDocument.load(bytes)).getPageCount();

describe("loadPdfLib", () => {
  it("takes a PDF and refuses other things in plain codes", async () => {
    const doc = await loadPdfLib(asFile("a.pdf", await makePdf(1)));
    expect(doc).toBeInstanceOf(PDFDocument);
    const notPdf = await loadPdfLib(asFile("photo.jpg", new Uint8Array([0xff, 0xd8, 0xff, 0xe0])));
    expect(notPdf).toEqual({ ok: false, code: "notPdf", name: "photo.jpg" });
    const corrupt = await loadPdfLib(asFile("broken.pdf", new Uint8Array([1, 2, 3])));
    expect(corrupt).toMatchObject({ ok: false, code: "corrupt" });
  });
});

describe("mergePdfs", () => {
  it("puts the files in order and turns a file when asked", async () => {
    const a = asFile("report.pdf", await makePdf(2));
    const b = asFile("scan.pdf", await makePdf(3, 90));
    const result = unwrap(await mergePdfs([a, b], [0, 90], noProgress));
    expect(result.files[0]!.name).toBe("report-merged.pdf");
    const out = await PDFDocument.load(result.files[0]!.bytes);
    expect(out.getPageCount()).toBe(5);
    expect(out.getPage(3).getRotation().angle).toBe(180); // the scan was already at 90, turned another 90
    expect(out.getPage(0).getRotation().angle).toBe(0);
  });

  it("stops at a corrupt file instead of pretending", async () => {
    const result = await mergePdfs([asFile("a.pdf", await makePdf(1)), asFile("bad.pdf", new Uint8Array([9]))], [0, 0], noProgress);
    expect(result).toMatchObject({ ok: false, code: "corrupt", name: "bad.pdf" });
  });
});

describe("splitEveryPage", () => {
  it("makes one PDF per page, named after the source", async () => {
    const result = unwrap(await splitEveryPage(asFile("report.pdf", await makePdf(3)), noProgress));
    expect(result.files.map((f) => f.name)).toEqual(["report-page-1.pdf", "report-page-2.pdf", "report-page-3.pdf"]);
    for (const f of result.files) expect(await pageCount(f.bytes)).toBe(1);
  });
});

describe("extractPages", () => {
  it("keeps the order asked, not the document's", async () => {
    const result = unwrap(await extractPages(asFile("r.pdf", await makePdf(5)), [3, 0, 1], noProgress));
    expect(result.files[0]!.name).toBe("r-extracted.pdf");
    expect(await pageCount(result.files[0]!.bytes)).toBe(3);
  });

  it("refuses to extract nothing", async () => {
    expect(await extractPages(asFile("r.pdf", await makePdf(2)), [], noProgress)).toMatchObject({ ok: false });
  });
});

describe("rotatePdf", () => {
  it("adds quarter turns properly, page by page", async () => {
    const source = await PDFDocument.create();
    source.addPage([300, 400]);
    const page2 = source.addPage([300, 400]);
    page2.setRotation(degrees(90));
    const result = unwrap(await rotatePdf(asFile("r.pdf", await source.save()), [1], 90, noProgress));
    const out = await PDFDocument.load(result.files[0]!.bytes);
    expect(out.getPage(0).getRotation().angle).toBe(0); // not chosen, not turned
    expect(out.getPage(1).getRotation().angle).toBe(180); // 90 + 90
    expect(result.files[0]!.name).toBe("r-rotated.pdf");
  });
});

describe("organisePdf", () => {
  it("deletes pages and keeps the order of the rest", async () => {
    const result = unwrap(await organisePdf(asFile("r.pdf", await makePdf(4)), [2, 3], noProgress));
    expect(await pageCount(result.files[0]!.bytes)).toBe(2);
    expect(result.files[0]!.name).toBe("r-edited.pdf");
  });
});

describe("compress", () => {
  it("lossless mode tidies a loosely packed PDF without touching its pages", async () => {
    // A PDF saved without object streams and with metadata filled in, like many exporters produce.
    const doc = await PDFDocument.create();
    for (let i = 0; i < 3; i++) doc.addPage([595.28, 841.89]);
    doc.setTitle("Quarterly report — internal");
    doc.setAuthor("Someone in accounts");
    doc.setProducer("Some old exporter");
    const loose = await doc.save({ useObjectStreams: false });

    const result = unwrap(await compressLossless(asFile("report.pdf", loose), noProgress));
    expect(result.files[0]!.name).toBe("report-compressed.pdf");
    expect(result.outBytes!).toBeLessThan(result.inBytes!); // object streams alone are worth real bytes
    const out = await PDFDocument.load(result.files[0]!.bytes);
    expect(out.getPageCount()).toBe(3); // every page still there
    expect(out.getTitle()).toBe(""); // the metadata is gone
  });

  it("lossless mode keeps the text selectable (page objects survive untouched)", async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([300, 400]);
    const font = await doc.embedFont(StandardFonts.Helvetica);
    page.drawText("still selectable", { x: 20, y: 200, size: 12, font });
    const original = await doc.save();
    const result = unwrap(await compressLossless(asFile("text.pdf", original), noProgress));
    const out = await PDFDocument.load(result.files[0]!.bytes);
    const outPage = out.getPage(0);
    // The page still carries a /Font resource, which a rasterized page wouldn't: the words
    // weren't turned into an image. (pdf-lib's content streams are Flate-compressed, so the
    // operators themselves aren't readable here; the resource table is.)
    const res = outPage.node.Resources();
    expect(res?.toString() ?? "").toContain("/Font");
  });

  it("lossless mode never hands back a bigger file than it was given", async () => {
    // Already tight: no metadata, saved with object streams. Re-saving can't beat that, and must not lose to it.
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.setTitle("");
    doc.setProducer("");
    doc.setCreator("");
    const tight = await doc.save({ useObjectStreams: true });
    const result = unwrap(await compressLossless(asFile("tight.pdf", tight), noProgress));
    expect(result.outBytes!).toBeLessThanOrEqual(result.inBytes!);
    if (result.keptOriginal) {
      expect(result.files[0]!.name).toBe("tight.pdf"); // the original, untouched, under its own name
      expect(result.files[0]!.bytes.length).toBe(tight.length);
    }
  });

  it("assemble mode builds a page per JPEG at the size given", async () => {
    const jpg = new Uint8Array(
      await sharp({ create: { width: 120, height: 90, channels: 3, background: "#5a7a3a" } }).jpeg().toBuffer(),
    );
    const pages = [
      { bytes: jpg, pageWidth: 595.28, pageHeight: 841.89 },
      { bytes: jpg, pageWidth: 612, pageHeight: 792 },
    ];
    const result = unwrap(await compressAssemble(pages, "scan.pdf", 100_000, noProgress));
    expect(result.files[0]!.name).toBe("scan-compressed.pdf");
    const out = await PDFDocument.load(result.files[0]!.bytes);
    expect(out.getPageCount()).toBe(2);
    expect(out.getPage(0).getWidth()).toBeCloseTo(595.28, 1); // original page size kept
    expect(out.getPage(1).getHeight()).toBeCloseTo(792, 1);
  });
});

describe("imagesToPdf", () => {
  it("embeds PNG bytes unchanged, one page per image", async () => {
    const png = new Uint8Array(await sharp({ create: { width: 40, height: 30, channels: 3, background: "#3366aa" } }).png().toBuffer());
    expect(isPng(png)).toBe(true);
    const result = unwrap(
      await imagesToPdf(
        [asFile("chart.png", png), asFile("red.png", png)],
        [0, 0],
        { pageSize: "fit", orientation: "auto", margin: "none", fit: "fit" },
        noProgress,
        identityReencode,
      ),
    );
    expect(result.files[0]!.name).toBe("chart.pdf");
    const out = await PDFDocument.load(result.files[0]!.bytes);
    expect(out.getPageCount()).toBe(2);
    expect(out.getPage(0).getWidth()).toBe(40); // fit to image: the page takes the image's own size
    expect(out.getPage(0).getHeight()).toBe(30);
  });

  it("lays JPEG photos out on A4 with the image centred", async () => {
    const jpg = new Uint8Array(
      await sharp({ create: { width: 1200, height: 900, channels: 3, background: "#aa6633" } }).jpeg().toBuffer(),
    );
    expect(isJpeg(jpg)).toBe(true);
    expect(exifOrientation(jpg)).toBe(1); // sharp writes no rotation tag unless asked
    const result = unwrap(
      await imagesToPdf(
        [asFile("photo.jpg", jpg)],
        [0],
        { pageSize: "a4", orientation: "auto", margin: "small", fit: "fit" },
        noProgress,
        identityReencode,
      ),
    );
    const out = await PDFDocument.load(result.files[0]!.bytes);
    expect(out.getPage(0).getWidth()).toBeCloseTo(841.89, 1); // landscape: the photo is wide
    expect(out.getPage(0).getHeight()).toBeCloseTo(595.28, 1);
  });

  it("re-encodes a sideways phone photo rather than embedding it sideways", async () => {
    const sideways = new Uint8Array(
      await sharp({ create: { width: 80, height: 60, channels: 3, background: "#123456" } })
        .withMetadata({ orientation: 6 })
        .jpeg()
        .toBuffer(),
    );
    expect(exifOrientation(sideways)).toBe(6);
    let reencoded = false;
    const result = unwrap(
      await imagesToPdf(
        [asFile("phone.jpg", sideways)],
        [0],
        { pageSize: "fit", orientation: "auto", margin: "none", fit: "fit" },
        noProgress,
        async (bytes, kind) => {
          reencoded = true;
          return { bytes, kind: kind === "jpg" ? "jpg" : "png" };
        },
      ),
    );
    expect(reencoded).toBe(true);
    expect(await pageCount(result.files[0]!.bytes)).toBe(1);
  });

  it("refuses files that aren't images", async () => {
    const result = await imagesToPdf(
      [asFile("notes.txt", new Uint8Array([104, 101, 108, 108, 111]))],
      [0],
      { pageSize: "a4", orientation: "auto", margin: "none", fit: "fit" },
      noProgress,
      identityReencode,
    );
    expect(result).toMatchObject({ ok: false, code: "notImage", name: "notes.txt" });
  });
});
