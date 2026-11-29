// pdf.js on the main thread, loaded lazily so the pages stay light. Its own nested worker does the
// heavy parsing; rendering needs a DOM canvas (pdf.js's render creates elements), so this is the one
// part of the reading side that can't live in our worker. Everything still happens on the device.
import { IOS_CANVAS_PIXEL_LIMIT, pageFileName, scaleImage } from "../core/index";
import { withBase } from "./url";
import type { FileIn, FileOut, JobResult, PdfToImagesOptions } from "./jobs";

/**
 * The viewport to render at, scaled down when the canvas would exceed what a browser can hold
 * (about 16.7 million pixels on iOS Safari). Returns the viewport and whether the cap bit.
 */
function cappedViewport(
  page: import("pdfjs-dist").PDFPageProxy,
  scale: number,
): { viewport: ReturnType<import("pdfjs-dist").PDFPageProxy["getViewport"]>; scaled: boolean } {
  const viewport = page.getViewport({ scale });
  if (viewport.width * viewport.height <= IOS_CANVAS_PIXEL_LIMIT) return { viewport, scaled: false };
  const capped = scaleImage(viewport.width, viewport.height, { maxPixels: IOS_CANVAS_PIXEL_LIMIT });
  return { viewport: page.getViewport({ scale: scale * (capped.width / viewport.width) }), scaled: true };
}

let pdfjsModule: Promise<typeof import("pdfjs-dist")> | undefined;

async function getPdfjs(): Promise<typeof import("pdfjs-dist")> {
  pdfjsModule ??= (async () => {
    const mod = await import("pdfjs-dist");
    const { default: workerUrl } = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
    mod.GlobalWorkerOptions.workerSrc = workerUrl;
    return mod;
  })();
  try {
    return await pdfjsModule;
  } catch (e) {
    // Don't remember a failed load (a dropped connection, a file that moved in a deploy): the next
    // try should start again instead of failing for ever.
    pdfjsModule = undefined;
    throw e;
  }
}

const isPdfByNameOrBytes = (file: FileIn): boolean =>
  file.name.toLowerCase().endsWith(".pdf") ||
  (file.bytes.length > 5 && file.bytes[0] === 0x25 && file.bytes[1] === 0x50 && file.bytes[2] === 0x44 && file.bytes[3] === 0x46);

let pdfWorker: InstanceType<typeof import("pdfjs-dist").PDFWorker> | undefined;

function sharedWorker(pdfjs: typeof import("pdfjs-dist")): InstanceType<typeof import("pdfjs-dist").PDFWorker> {
  if (!pdfWorker || pdfWorker.destroyed) pdfWorker = new pdfjs.PDFWorker();
  return pdfWorker;
}

async function openDoc(file: FileIn): Promise<Awaited<ReturnType<typeof import("pdfjs-dist").getDocument>>["promise"] | JobResult> {
  if (!isPdfByNameOrBytes(file)) return { ok: false, code: "notPdf", name: file.name };
  let pdfjs: typeof import("pdfjs-dist");
  try {
    pdfjs = await getPdfjs();
  } catch {
    // The PDF reader itself couldn't be loaded. That's not the file's fault, so don't say it is.
    return { ok: false, code: "generic" };
  }
  try {
    return await pdfjs.getDocument({
      data: file.bytes.slice(),
      // One pdf.js worker for the whole page, started at warm-up. By default every document spawns
      // its own, which would fetch the worker script again each time (and fail with no connection).
      worker: sharedWorker(pdfjs),
      isEvalSupported: false,
      // pdf.js's PDF form scripting is never needed here (no forms are filled, no scripts run) and the scripting engine isn't
      // shipped. Off explicitly: advisory GHSA-hq66-cqwq-w95j is about it being on (the default).
      enableScripting: false,
      // Everything pdf.js may need is served from our own origin (public/pdfjs): the base-14 fonts,
      // the character maps that CJK and other CID-keyed fonts use, and the decoders for JBIG2 and
      // JPEG 2000 scans and ICC colour profiles. Without these URLs pdf.js skips them and such
      // pages render blank or wrong.
      standardFontDataUrl: withBase("/pdfjs/standard_fonts/"),
      cMapUrl: withBase("/pdfjs/cmaps/"),
      cMapPacked: true,
      wasmUrl: withBase("/pdfjs/wasm/"),
    } as unknown as Parameters<typeof pdfjs.getDocument>[0]).promise;
  } catch (e) {
    if ((e as { name?: string })?.name === "PasswordException") return { ok: false, code: "encrypted", name: file.name };
    return { ok: false, code: "corrupt", name: file.name };
  }
}

/** A one-page PDF built in code, used only to start pdf.js's own worker ahead of time. */
function tinyPdf(): Uint8Array {
  const objects = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 10 10]>>"];
  let out = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((o, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  out += `trailer\n<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(out);
}

/**
 * Fetch pdf.js and its worker now, while the page is still online, instead of at first use. The
 * privacy page tells people to turn their Wi-Fi off after the page loads; for that to be true the
 * pieces a tool needs have to be here already.
 */
export async function warmPdfjs(): Promise<void> {
  const doc = await openDoc({ name: "warm-up.pdf", bytes: tinyPdf() });
  if ("numPages" in doc) void doc.loadingTask.destroy();
}

const isDoc = (d: object | JobResult): d is { numPages: number } => typeof (d as { numPages?: number }).numPages === "number";

/** How many pages, and is it readable at all? Catches password-protected and damaged files early. */
export async function inspectPdf(file: FileIn): Promise<JobResult> {
  const doc = await openDoc(file);
  if (!isDoc(doc)) return doc as JobResult;
  const pageCount = doc.numPages;
  void doc.loadingTask.destroy();
  return { ok: true, files: [], pageCount };
}

/**
 * Render every page (or chosen pages) to a JPEG for the compress tool, keeping each page's original
 * size in points so the rebuilt PDF has the same page dimensions. Runs on the main thread like the
 * rest of pdf.js (DOM canvas), yielding between pages.
 */
export async function rasterizePdfToJpegs(
  file: FileIn,
  options: { scale: 1 | 2; quality: number },
  onProgress: (done: number, total: number) => void,
  isCancelled: () => boolean,
): Promise<{ pages: { bytes: Uint8Array; pageWidth: number; pageHeight: number }[]; scaled: boolean } | JobResult | "cancelled"> {
  const doc = await openDoc(file);
  if (!isDoc(doc)) return doc as JobResult;
  const pages: { bytes: Uint8Array; pageWidth: number; pageHeight: number }[] = [];
  let scaled = false;
  for (let pageNo = 0; pageNo < doc.numPages; pageNo++) {
    if (isCancelled()) {
      void doc.loadingTask.destroy();
      return "cancelled";
    }
    onProgress(pageNo, doc.numPages);
    const page = await doc.getPage(pageNo + 1);
    const base = page.getViewport({ scale: 1 }); // points: the size the page keeps in the new PDF
    const render = cappedViewport(page, options.scale);
    scaled = scaled || render.scaled;
    const w = Math.max(1, Math.ceil(render.viewport.width));
    const h = Math.max(1, Math.ceil(render.viewport.height));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    await page.render({ canvas, canvasContext: ctx, viewport: render.viewport } as unknown as Parameters<typeof page.render>[0]).promise;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encoding failed"))), "image/jpeg", options.quality);
    });
    pages.push({
      bytes: new Uint8Array(await blob.arrayBuffer()),
      pageWidth: base.width,
      pageHeight: base.height,
    });
    canvas.width = 0;
    canvas.height = 0;
    page.cleanup();
  }
  void doc.loadingTask.destroy();
  onProgress(doc.numPages, doc.numPages);
  return { pages, scaled };
}

/**
 * Render chosen PDF pages to JPG or PNG files, one file per page. Runs on the main thread because
 * pdf.js's renderer needs a DOM canvas; the pages yield to the browser between renders, progress is
 * announced, and `isCancelled` is checked between pages.
 */
export async function renderPdfToImages(
  file: FileIn,
  options: PdfToImagesOptions,
  onProgress: (done: number, total: number) => void,
  isCancelled: () => boolean,
): Promise<JobResult | "cancelled"> {
  const doc = await openDoc(file);
  if (!isDoc(doc)) return doc as JobResult;
  const all = Array.from({ length: doc.numPages }, (_, i) => i);
  const pages = options.pages?.length ? options.pages : all;
  const files: FileOut[] = [];
  let scaled = false;
  for (let i = 0; i < pages.length; i++) {
    if (isCancelled()) {
      void doc.loadingTask.destroy();
      return "cancelled";
    }
    const pageNo = pages[i]!;
    if (pageNo < 0 || pageNo >= doc.numPages) continue;
    onProgress(i, pages.length);
    const page = await doc.getPage(pageNo + 1);
    const render = cappedViewport(page, options.scale);
    scaled = scaled || render.scaled;
    const w = Math.max(1, Math.ceil(render.viewport.width));
    const h = Math.max(1, Math.ceil(render.viewport.height));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    if (options.format === "jpeg") {
      ctx.fillStyle = "#ffffff"; // JPEG has no transparency: keep white paper behind the page
      ctx.fillRect(0, 0, w, h);
    }
    await page.render({ canvas, canvasContext: ctx, viewport: render.viewport } as unknown as Parameters<typeof page.render>[0]).promise;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encoding failed"))), `image/${options.format}`, options.quality);
    });
    const ext = options.format === "jpeg" ? "jpg" : "png";
    files.push({ name: pageFileName(file.name, pageNo + 1, ext), bytes: new Uint8Array(await blob.arrayBuffer()) });
    canvas.width = 0; // let the browser drop the memory straight away
    canvas.height = 0;
    page.cleanup();
  }
  void doc.loadingTask.destroy();
  onProgress(pages.length, pages.length);
  return {
    ok: true,
    files,
    inBytes: file.bytes.length,
    outBytes: files.reduce((n, f) => n + f.bytes.length, 0),
    scaled, // true when a page's canvas had to come down for the browser; the page says so
  };
}
