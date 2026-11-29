// The tool engine. Every heavy job runs here, in a Web Worker on the user's device: no file is ever
// put on the network. Results move back to the page by transfer, not by upload.
// pdf-lib (MIT) is bundled here for the jobs that rebuild a document; pdf.js (Apache-2.0) reads
// PDFs on the main thread instead, because its renderer needs a DOM canvas (see lib/pdfjs-main.ts).
import type { ErrorCode, Job, JobResult, WorkerIn, WorkerOut } from "./jobs";
import {
  compressAssemble,
  compressLossless,
  extractPages,
  imagesToPdf,
  mergePdfs,
  organisePdf,
  rotatePdf,
  splitEveryPage,
  type Progress,
} from "./pdfops";

// The DOM type for `self` is Window, whose postMessage has a different signature; this is a worker.
const ctx = self as unknown as {
  postMessage(message: WorkerOut, transfer?: Transferable[]): void;
  onmessage: ((ev: MessageEvent<WorkerIn>) => void) | null;
};

const post = (msg: WorkerOut, transfer: Transferable[] = []): void => {
  ctx.postMessage(msg, transfer);
};

async function runJob(job: Job, progress: Progress): Promise<JobResult> {
  switch (job.kind) {
    case "images-to-pdf": return imagesToPdf(job.files, job.rotations, job.options, progress, reencode);
    case "merge": return mergePdfs(job.files, job.rotations, progress);
    case "split-pages": return splitEveryPage(job.file, progress);
    case "extract-pages": return extractPages(job.file, job.pages, progress);
    case "rotate": return rotatePdf(job.file, job.pages, job.degrees, progress);
    case "organise": return organisePdf(job.file, job.keep, progress);
    case "compress-lossless": return compressLossless(job.file, progress);
    case "compress-assemble": return compressAssemble(job.pages, job.firstName, job.inBytes, progress);
    // The reading jobs (inspect, pdf-to-images) and the main-thread pseudo-job
    // (compress-rasterize) never reach this worker; one that does says so rather than pretending.
    default: return { ok: false, code: "generic" };
  }
}

// WebP, turned and mirrored images can't go straight into a PDF: draw them out (EXIF applied,
// turned as asked) and re-encode. Still all on the device.
const reencode = async (bytes: Uint8Array, kind: "png" | "jpg" | "webp", rot: number) => {
  const bmp = await createImageBitmap(new Blob([bytes as unknown as BlobPart]), { imageOrientation: "from-image" });
  const w = rot === 90 || rot === 270 ? bmp.height : bmp.width;
  const h = rot === 90 || rot === 270 ? bmp.width : bmp.height;
  const canvas = new OffscreenCanvas(w, h);
  const canvasCtx = canvas.getContext("2d")!;
  if (kind !== "png") {
    canvasCtx.fillStyle = "#ffffff"; // JPEG has no transparency: keep white paper behind the photo
    canvasCtx.fillRect(0, 0, w, h);
  }
  canvasCtx.translate(w / 2, h / 2);
  canvasCtx.rotate((rot * Math.PI) / 180);
  canvasCtx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
  const blob = await canvas.convertToBlob({ type: kind === "jpg" ? "image/jpeg" : "image/png", quality: 0.92 });
  return { bytes: new Uint8Array(await blob.arrayBuffer()), kind: kind === "jpg" ? ("jpg" as const) : ("png" as const) };
};

ctx.onmessage = async (ev: MessageEvent<WorkerIn>): Promise<void> => {
  const { id, job } = ev.data;
  const progress: Progress = (done, total) => post({ id, type: "progress", done, total });
  let result: JobResult;
  try {
    result = await runJob(job, progress);
  } catch {
    result = { ok: false, code: "generic" as ErrorCode };
  }
  const transfer: Transferable[] = result.ok ? result.files.map((f) => f.bytes.buffer as ArrayBuffer) : [];
  post({ id, type: "result", result }, transfer);
};
