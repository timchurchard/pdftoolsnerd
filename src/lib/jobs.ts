// Job types shared by the page code and the worker. All heavy work happens in the worker (see
// pdftools.worker.ts); bytes move by transfer, never by network.

export interface FileIn {
  name: string;
  bytes: Uint8Array;
}

export interface FileOut {
  name: string;
  bytes: Uint8Array;
}

export interface ImagesToPdfOptions {
  pageSize: "a4" | "letter" | "fit";
  orientation: "auto" | "portrait" | "landscape";
  margin: "none" | "small" | "big";
  fit: "fit" | "fill";
}

export interface PdfToImagesOptions {
  format: "jpeg" | "png";
  /** 1 = about 96 dpi, 2 = high. */
  scale: 1 | 2;
  /** JPEG quality, 0 to 1. Ignored for PNG. */
  quality: number;
  /** Zero-based page indexes; undefined means every page. */
  pages?: number[];
}

export type Job =
  | { kind: "inspect"; file: FileIn }
  | { kind: "images-to-pdf"; files: FileIn[]; rotations: number[]; options: ImagesToPdfOptions }
  | { kind: "pdf-to-images"; file: FileIn; options: PdfToImagesOptions }
  | {
      kind: "merge";
      files: FileIn[];
      /** Quarter-turn rotation applied to every page of each file, in the same order. */
      rotations: number[];
    }
  | { kind: "split-pages"; file: FileIn }
  | { kind: "extract-pages"; file: FileIn; pages: number[] }
  | { kind: "rotate"; file: FileIn; pages: number[] | null; degrees: number }
  | { kind: "organise"; file: FileIn; keep: number[] }
  | { kind: "compress-lossless"; file: FileIn }
  | {
      kind: "compress-assemble";
      /** One JPEG per page, with the page's size in points; the worker builds the PDF around them. */
      pages: { bytes: Uint8Array; pageWidth: number; pageHeight: number }[];
      inBytes: number;
      firstName: string;
    }
  | {
      /** Main-thread pseudo-job: rasterize with pdf.js (renderPdfToImages-style), then hand the
       * pages to compress-assemble in the worker. Never sent to the worker as-is. */
      kind: "compress-rasterize";
      file: FileIn;
      options: { scale: 1 | 2; quality: number };
    };

/** Machine-readable failure; the page turns it into words from the locale's content. */
export type ErrorCode = "notPdf" | "notImage" | "corrupt" | "encrypted" | "generic";

export type JobResult =
  | {
      ok: true;
      files: FileOut[];
      pageCount?: number;
      inBytes?: number;
      outBytes?: number;
      scaled?: boolean;
      /** How many outputs are the untouched original because shrinking it would have made it bigger. */
      keptOriginal?: number;
    }
  | { ok: false; code: ErrorCode; name?: string };

export type WorkerIn = { id: number; job: Job };
export type WorkerOut =
  | { id: number; type: "progress"; done: number; total: number }
  | { id: number; type: "result"; result: JobResult };
