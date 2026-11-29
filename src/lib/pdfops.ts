// PDF operations that rebuild a document, written against pdf-lib only so they can be tested in
// node with real bytes (test/pdfops.test.ts). The worker adds the pdf.js reading side and the
// OffscreenCanvas re-encoder on top of these.
import { PDFDocument, PDFName, degrees } from "pdf-lib";
import { addRotation, baseName, imagePlacement, pageFileName, withSuffix } from "../core/index";
import type { FileIn, FileOut, ImagesToPdfOptions, JobResult } from "./jobs";

const starts = (b: Uint8Array, sig: number[]): boolean => sig.every((v, i) => b[i] === v);
export const isPng = (b: Uint8Array): boolean => starts(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
export const isJpeg = (b: Uint8Array): boolean => b[0] === 0xff && b[1] === 0xd8;
export const isWebp = (b: Uint8Array): boolean =>
  starts(b, [0x52, 0x49, 0x46, 0x46]) && starts(b.subarray(8, 12), [0x57, 0x45, 0x42, 0x50]);

/** EXIF orientation of a JPEG, 1-8 (1 = upright, anything else needs turning or mirroring). */
export function exifOrientation(b: Uint8Array): number {
  let i = 2;
  while (i + 4 < b.length) {
    if (b[i] !== 0xff) return 1;
    const marker = b[i + 1]!;
    if (marker === 0xd9 || marker === 0xda) return 1; // start of image data: no EXIF ahead
    const len = (b[i + 2]! << 8) | b[i + 3]!;
    if (marker === 0xe1 && len > 10 && starts(b.subarray(i + 4, i + 10), [0x45, 0x78, 0x69, 0x66, 0x00, 0x00])) {
      const tiff = i + 10;
      const le = b[tiff] === 0x49 && b[tiff + 1] === 0x49; // "II" = little endian, "MM" = big
      const rd16 = (p: number): number => (le ? b[p]! | (b[p + 1]! << 8) : (b[p]! << 8) | b[p + 1]!);
      const rd32 = (p: number): number =>
        le
          ? (b[p]! | (b[p + 1]! << 8) | (b[p + 2]! << 16) | (b[p + 3]! << 24)) >>> 0
          : ((b[p]! << 24) | (b[p + 1]! << 16) | (b[p + 2]! << 8) | b[p + 3]!) >>> 0;
      const ifd0 = tiff + rd32(tiff + 4);
      const count = rd16(ifd0);
      for (let e = 0; e < count; e++) {
        const entry = ifd0 + 2 + e * 12;
        if (rd16(entry) === 0x0112) {
          const v = rd16(entry + 8);
          return v >= 1 && v <= 8 ? v : 1;
        }
      }
      return 1;
    }
    i += 2 + len;
  }
  return 1;
}

export type Progress = (done: number, total: number) => void;

export async function loadPdfLib(file: FileIn): Promise<PDFDocument | JobResult> {
  if (!file.name.toLowerCase().endsWith(".pdf") && !starts(file.bytes.subarray(0, 5), [0x25, 0x50, 0x44, 0x46])) {
    return { ok: false, code: "notPdf", name: file.name };
  }
  try {
    const doc = await PDFDocument.load(file.bytes, { ignoreEncryption: true });
    if (doc.isEncrypted) return { ok: false, code: "encrypted", name: file.name };
    return doc;
  } catch {
    return { ok: false, code: "corrupt", name: file.name };
  }
}

const isDoc = (d: PDFDocument | JobResult): d is PDFDocument => d instanceof PDFDocument;

const totalBytes = (files: FileIn[]): number => files.reduce((n, f) => n + f.bytes.length, 0);

/**
 * Turn a list of images into one PDF, one page per image, using the layout maths from
 * src/core. PNG bytes and upright JPEG bytes are embedded unchanged; anything else
 * (WebP, turned or mirrored images) is handed to `reencode`, which the worker implements
 * with OffscreenCanvas.
 */
export async function imagesToPdf(
  files: FileIn[],
  rotations: number[],
  options: ImagesToPdfOptions,
  progress: Progress,
  reencode: (bytes: Uint8Array, kind: "png" | "jpg" | "webp", rot: number) => Promise<{ bytes: Uint8Array; kind: "png" | "jpg" }>,
): Promise<JobResult> {
  const out = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    progress(i, files.length);
    let bytes = file.bytes;
    let kind: "png" | "jpg" | "webp" | "other" = isPng(bytes) ? "png" : isJpeg(bytes) ? "jpg" : isWebp(bytes) ? "webp" : "other";
    if (kind === "other") return { ok: false, code: "notImage", name: file.name };
    const rot = (((rotations[i] ?? 0) % 360) + 360) % 360;
    if (kind === "webp" || rot !== 0 || (kind === "jpg" && exifOrientation(bytes) > 1)) {
      try {
        const redone = await reencode(bytes, kind, rot);
        bytes = redone.bytes;
        kind = redone.kind;
      } catch {
        return { ok: false, code: "corrupt", name: file.name };
      }
    }
    try {
      const img = kind === "jpg" ? await out.embedJpg(bytes) : await out.embedPng(bytes);
      const placement = imagePlacement({
        imageWidth: img.width,
        imageHeight: img.height,
        pageSize: options.pageSize === "fit" ? { kind: "fit" } : { kind: options.pageSize },
        orientation: options.orientation,
        margin: options.margin,
        fit: options.fit,
      });
      const page = out.addPage([placement.pageWidth, placement.pageHeight]);
      page.drawImage(img, { x: placement.x, y: placement.y, width: placement.width, height: placement.height });
    } catch {
      return { ok: false, code: "corrupt", name: file.name };
    }
  }
  progress(files.length, files.length);
  const saved = await out.save();
  const firstName = files[0]?.name ?? "images";
  return {
    ok: true,
    files: [{ name: `${baseName(firstName) || "images"}.pdf`, bytes: saved }],
    inBytes: totalBytes(files),
    outBytes: saved.length,
  };
}

export async function mergePdfs(files: FileIn[], rotations: number[], progress: Progress): Promise<JobResult> {
  const out = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    progress(i, files.length);
    const src = await loadPdfLib(files[i]!);
    if (!isDoc(src)) return src;
    const copied = await out.copyPages(src, src.getPageIndices());
    const delta = (((rotations[i] ?? 0) % 360) + 360) % 360;
    for (const p of copied) {
      if (delta) {
        const r = addRotation(p.getRotation().angle, delta);
        if (r.ok) p.setRotation(degrees(r.degrees));
      }
      out.addPage(p);
    }
  }
  progress(files.length, files.length);
  const saved = await out.save();
  return {
    ok: true,
    files: [{ name: withSuffix(files[0]?.name ?? "merged.pdf", "-merged"), bytes: saved }],
    inBytes: totalBytes(files),
    outBytes: saved.length,
  };
}

export async function splitEveryPage(file: FileIn, progress: Progress): Promise<JobResult> {
  const src = await loadPdfLib(file);
  if (!isDoc(src)) return src;
  const files: FileOut[] = [];
  const indices = src.getPageIndices();
  for (let i = 0; i < indices.length; i++) {
    progress(i, indices.length);
    const doc = await PDFDocument.create();
    const [page] = await doc.copyPages(src, [indices[i]!]);
    doc.addPage(page);
    const saved = await doc.save();
    files.push({ name: pageFileName(file.name, indices[i]! + 1, "pdf"), bytes: saved });
  }
  progress(indices.length, indices.length);
  return { ok: true, files, inBytes: file.bytes.length, outBytes: files.reduce((n, f) => n + f.bytes.length, 0) };
}

export async function extractPages(file: FileIn, pages: number[], progress: Progress): Promise<JobResult> {
  const src = await loadPdfLib(file);
  if (!isDoc(src)) return src;
  if (pages.length === 0) return { ok: false, code: "generic" };
  progress(0, pages.length);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, pages);
  for (const p of copied) out.addPage(p);
  const saved = await out.save();
  progress(pages.length, pages.length);
  return {
    ok: true,
    files: [{ name: withSuffix(file.name, "-extracted"), bytes: saved }],
    inBytes: file.bytes.length,
    outBytes: saved.length,
  };
}

export async function rotatePdf(file: FileIn, pages: number[] | null, degreesToTurn: number, progress: Progress): Promise<JobResult> {
  const src = await loadPdfLib(file);
  if (!isDoc(src)) return src;
  const indices = pages ?? src.getPageIndices();
  progress(0, indices.length);
  for (const i of indices) {
    const page = src.getPage(i);
    const r = addRotation(page.getRotation().angle, degreesToTurn);
    if (r.ok) page.setRotation(degrees(r.degrees));
    else return { ok: false, code: "generic" };
  }
  const saved = await src.save();
  progress(indices.length, indices.length);
  return {
    ok: true,
    files: [{ name: withSuffix(file.name, "-rotated"), bytes: saved }],
    inBytes: file.bytes.length,
    outBytes: saved.length,
  };
}

export async function organisePdf(file: FileIn, keep: number[], progress: Progress): Promise<JobResult> {
  const src = await loadPdfLib(file);
  if (!isDoc(src)) return src;
  if (keep.length === 0) return { ok: false, code: "generic" };
  progress(0, keep.length);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, keep);
  for (const p of copied) out.addPage(p);
  const saved = await out.save();
  progress(keep.length, keep.length);
  return {
    ok: true,
    files: [{ name: withSuffix(file.name, "-edited"), bytes: saved }],
    inBytes: file.bytes.length,
    outBytes: saved.length,
  };
}

/**
 * "Keep text, small savings": empty the info dictionary, drop the XMP metadata stream, and re-pack
 * the file with object streams (many PDFs aren't packed that way). Every page stays exactly as it
 * was — text selectable, images untouched — and if there was nothing to tidy, the result says
 * "no saving" instead of pretending.
 */
export async function compressLossless(file: FileIn, progress: Progress): Promise<JobResult> {
  const src = await loadPdfLib(file);
  if (!isDoc(src)) return src;
  progress(0, 1);
  src.setTitle("");
  src.setAuthor("");
  src.setSubject("");
  src.setKeywords([]);
  src.setProducer("");
  src.setCreator("");
  src.catalog.delete(PDFName.of("Metadata"));
  const saved = await src.save({ useObjectStreams: true });
  progress(1, 1);
  if (saved.length >= file.bytes.length) {
    // Already tight: a compressor must never hand back something bigger, so return the original.
    return {
      ok: true,
      files: [{ name: file.name, bytes: file.bytes }],
      inBytes: file.bytes.length,
      outBytes: file.bytes.length,
      keptOriginal: 1,
    };
  }
  return {
    ok: true,
    files: [{ name: withSuffix(file.name, "-compressed"), bytes: saved }],
    inBytes: file.bytes.length,
    outBytes: saved.length,
  };
}

/** "Smaller, text becomes images": one JPEG per page (rendered by pdf.js on the main thread), reassembled here. */
export async function compressAssemble(
  pages: { bytes: Uint8Array; pageWidth: number; pageHeight: number }[],
  firstName: string,
  inBytes: number,
  progress: Progress,
): Promise<JobResult> {
  if (pages.length === 0) return { ok: false, code: "generic" };
  const out = await PDFDocument.create();
  for (let i = 0; i < pages.length; i++) {
    progress(i, pages.length);
    const p = pages[i]!;
    try {
      const img = await out.embedJpg(p.bytes);
      const page = out.addPage([p.pageWidth, p.pageHeight]);
      page.drawImage(img, { x: 0, y: 0, width: p.pageWidth, height: p.pageHeight });
    } catch {
      return { ok: false, code: "corrupt", name: firstName };
    }
  }
  progress(pages.length, pages.length);
  const saved = await out.save();
  return {
    ok: true,
    files: [{ name: withSuffix(firstName, "-compressed"), bytes: saved }],
    inBytes,
    outBytes: saved.length,
  };
}
