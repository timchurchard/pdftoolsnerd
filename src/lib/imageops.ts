// The image tools' engine. Runs on the main thread: the browser decodes images off the main thread
// (createImageBitmap), SVG needs the DOM like pdf.js's renderer does, and the per-file loop yields
// between files so progress updates and the cancel button work. Nothing here touches the network —
// files are read, drawn and re-encoded on the device.
import { IOS_CANVAS_PIXEL_LIMIT, baseName, cropRect, scaleImage } from "../core/index";
import type { FileIn, FileOut, JobResult } from "./jobs";
export type ImageFormat = "jpeg" | "png" | "webp";

export type ImageJob =
  | { kind: "convert"; files: FileIn[]; format: ImageFormat; quality: number; background: string }
  | { kind: "resize"; files: FileIn[]; percent?: number; maxWidth?: number; maxHeight?: number }
  | { kind: "compress-image"; files: FileIn[]; format: "keep" | ImageFormat; quality: number; background: string }
  | {
      kind: "rotate-image";
      files: FileIn[];
      /** Quarter turns per file (0/90/180/270, already normalised by the page). */
      rotations: number[];
      /** Mirror per file. */
      flips: { horizontal: boolean; vertical: boolean }[];
    }
  | { kind: "crop"; file: FileIn; insets: { left: number; top: number; right: number; bottom: number } };

const starts = (b: Uint8Array, sig: number[]): boolean => sig.every((v, i) => b[i] === v);

const looksLikeSvg = (file: FileIn): boolean =>
  file.name.toLowerCase().endsWith(".svg") ||
  starts(file.bytes.subarray(0, 5), [0x3c, 0x3f, 0x78, 0x6d, 0x6c]) || // "<?xml"
  starts(file.bytes.subarray(0, 4), [0x3c, 0x73, 0x76, 0x67]); // "<svg"

/** The file's extension without the dot, lowercased; "" when it has none (a file called "png" has no extension). */
const extension = (file: FileIn): string => {
  const name = file.name.slice(Math.max(file.name.lastIndexOf("/"), file.name.lastIndexOf("\\")) + 1);
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
};

/** The format a file already is, used when a tool keeps the original. SVG always becomes PNG. */
function sourceFormat(file: FileIn): ImageFormat | null {
  const ext = extension(file);
  if (ext === "png" || starts(file.bytes.subarray(0, 8), [0x89, 0x50, 0x4e, 0x47])) return "png";
  if (ext === "webp") return "webp";
  if (ext === "jpg" || ext === "jpeg" || starts(file.bytes.subarray(0, 3), [0xff, 0xd8, 0xff])) return "jpeg";
  if (ext === "svg" || looksLikeSvg(file)) return "png"; // drawings come out as PNG
  return null;
}

interface Decoded {
  /** Something drawable: an ImageBitmap, or an HTMLImageElement for SVG. */
  source: CanvasImageSource;
  width: number;
  height: number;
}

async function decode(file: FileIn): Promise<Decoded | JobResult> {
  const bytes = file.bytes;
  if (looksLikeSvg(file)) {
    // SVG needs the DOM renderer; draw it at the size the drawing asks for (1024 wide if it doesn't).
    const url = URL.createObjectURL(new Blob([bytes as unknown as BlobPart], { type: "image/svg+xml" }));
    try {
      const img = new Image();
      img.decoding = "async";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("svg"));
        img.src = url;
      });
      const width = Math.max(1, Math.round(img.naturalWidth || 1024));
      const height = Math.max(1, Math.round(img.naturalHeight || (img.naturalWidth ? (img.naturalWidth * 3) / 4 : 1024)));
      // A drawing can declare absurd dimensions; nothing may exceed what a canvas can hold.
      const capped = width * height > IOS_CANVAS_PIXEL_LIMIT ? scaleImage(width, height, { maxPixels: IOS_CANVAS_PIXEL_LIMIT }) : null;
      return { source: img, width: capped?.width ?? width, height: capped?.height ?? height };
    } catch {
      return { ok: false, code: "corrupt", name: file.name };
    } finally {
      // The element keeps the decoded image once loaded, so the blob URL can go now.
      URL.revokeObjectURL(url);
    }
  }
  try {
    const bitmap = await createImageBitmap(new Blob([bytes as unknown as BlobPart]), { imageOrientation: "from-image" });
    return { source: bitmap, width: bitmap.width, height: bitmap.height };
  } catch {
    return { ok: false, code: "corrupt", name: file.name };
  }
}

const isDecoded = (d: Decoded | JobResult): d is Decoded => "source" in d;

/** Draw the decoded image to a fresh canvas, turning and mirroring it on the way if asked. */
function drawToCanvas(
  decoded: Decoded,
  width: number,
  height: number,
  fillBackground: string | null,
  turn?: { degrees?: number; flipHorizontal?: boolean; flipVertical?: boolean },
): HTMLCanvasElement {
  const swap = turn?.degrees === 90 || turn?.degrees === 270;
  const canvas = document.createElement("canvas");
  canvas.width = swap ? height : width;
  canvas.height = swap ? width : height;
  const ctx = canvas.getContext("2d")!;
  if (fillBackground) {
    ctx.fillStyle = fillBackground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.translate(canvas.width / 2, canvas.height / 2);
  if (turn?.degrees) ctx.rotate((turn.degrees * Math.PI) / 180);
  if (turn?.flipHorizontal || turn?.flipVertical) ctx.scale(turn.flipHorizontal ? -1 : 1, turn.flipVertical ? -1 : 1);
  // Always draw the image at its own width and height, centred on the origin: the canvas was
  // already swapped for quarter turns, and the rotation above does the turning. (Swapping the
  // draw size too stretched the picture and left empty bands.)
  ctx.drawImage(decoded.source, -(width / 2), -(height / 2), width, height);
  return canvas;
}

async function encode(canvas: HTMLCanvasElement, format: ImageFormat, quality: number): Promise<Uint8Array> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), `image/${format}`, quality);
  });
  return new Uint8Array(await blob.arrayBuffer());
}

function outName(
  file: FileIn,
  format: ImageFormat,
  kind: "convert" | "resized" | "smaller" | "turned" | "cropped",
  dims?: { width: number; height: number },
): string {
  const base = baseName(file.name) || "image";
  const ext = format === "jpeg" ? "jpg" : format === "webp" ? "webp" : "png";
  const originalExt = extension(file);
  if (kind === "convert" && originalExt !== ext) return `${base}.${ext}`;
  const middle = kind === "resized" && dims ? `-${dims.width}x${dims.height}` : kind === "convert" ? "-converted" : `-${kind}`;
  return `${base}${middle}.${ext}`;
}

const release = (decoded: Decoded): void => {
  if ("close" in decoded.source && typeof decoded.source.close === "function") {
    (decoded.source as ImageBitmap).close();
  }
};

const passQuality = (format: ImageFormat, quality: number): number => (format === "png" ? 1 : quality);

/**
 * Run one of the batch image jobs. `onProgress` gets one tick per file; `isCancelled` is checked
 * between files. Returns "cancelled" when stopped part-way.
 */
export async function runImageJob(
  job: ImageJob,
  onProgress: (done: number, total: number) => void,
  isCancelled: () => boolean,
): Promise<JobResult | "cancelled"> {
  const files = job.kind === "crop" ? [job.file] : job.files;
  const out: FileOut[] = [];
  let scaled = false;
  let keptOriginal = 0;
  let inBytes = 0;
  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    if (isCancelled()) return "cancelled";
    onProgress(i, files.length);
    inBytes += file.bytes.length;
    const source = sourceFormat(file);
    if (job.kind !== "convert" && job.kind !== "compress-image" && !source) {
      return { ok: false, code: "notImage", name: file.name };
    }
    if (job.kind === "crop" && !source) return { ok: false, code: "notImage", name: file.name };
    const decoded = await decode(file);
    if (!isDecoded(decoded)) return decoded;

    // Format: an explicit one, or the original (SVG counts as PNG).
    const format: ImageFormat =
      job.kind === "convert" ? job.format : job.kind === "compress-image" ? (job.format === "keep" ? (source ?? "png") : job.format) : (source ?? "png");

    // Canvas limits: images bigger than about 16.7 million pixels can't be drawn on iOS Safari.
    let width = decoded.width;
    let height = decoded.height;
    const jobScale = (() => {
      if (job.kind === "resize") {
        return scaleImage(width, height, {
          percent: job.percent,
          maxWidth: job.maxWidth,
          maxHeight: job.maxHeight,
        });
      }
      return null;
    })();
    if (jobScale) {
      width = jobScale.width;
      height = jobScale.height;
    }
    if (width * height > IOS_CANVAS_PIXEL_LIMIT) {
      const capped = scaleImage(width, height, { maxPixels: IOS_CANVAS_PIXEL_LIMIT });
      width = capped.width;
      height = capped.height;
      scaled = true;
    }

    let canvas: HTMLCanvasElement;
    let name: string;
    const turn =
      job.kind === "rotate-image"
        ? {
            degrees: (((job.rotations[i] ?? 0) % 360) + 360) % 360,
            flipHorizontal: job.flips[i]?.horizontal ?? false,
            flipVertical: job.flips[i]?.vertical ?? false,
          }
        : undefined;

    if (job.kind === "crop") {
      const rect = cropRect(decoded.width, decoded.height, job.insets);
      if (!rect.ok) {
        release(decoded);
        return { ok: false, code: "generic", name: file.name };
      }
      // The pixel cap applies here too: draw at the capped size and cut the box out at the same
      // proportion, so an oversized image crops a downscaled copy rather than an unbounded canvas.
      const scale = width / decoded.width;
      if (scale !== 1) scaled = true;
      canvas = drawToCanvas(decoded, width, height, null);
      const cut = document.createElement("canvas");
      cut.width = Math.max(1, Math.round(rect.width * scale));
      cut.height = Math.max(1, Math.round(rect.height * scale));
      const cctx = cut.getContext("2d")!;
      cctx.drawImage(
        canvas,
        rect.x * scale,
        rect.y * scale,
        rect.width * scale,
        rect.height * scale,
        0,
        0,
        cut.width,
        cut.height,
      );
      canvas.width = 0; // drop the big canvas right away
      canvas = cut;
      name = outName(file, format, "cropped");
    } else {
      const needsBackground = format === "jpeg";
      const background = job.kind === "convert" || job.kind === "compress-image" ? job.background : "#ffffff";
      canvas = drawToCanvas(decoded, width, height, needsBackground ? background : null, turn);
      name =
        job.kind === "resize"
          ? outName(file, format, "resized", { width, height })
          : job.kind === "compress-image"
            ? outName(file, format, "smaller")
            : job.kind === "rotate-image"
              ? outName(file, format, "turned")
              : outName(file, format, "convert");
    }
    release(decoded);
    try {
      // A quality knob only exists on the convert and compress jobs; the others re-encode at
      // high quality so a resize or a turn costs as little as possible.
      const quality = job.kind === "convert" || job.kind === "compress-image" ? job.quality : 0.92;
      const bytes = await encode(canvas, format, passQuality(format, quality));
      canvas.width = 0;
      canvas.height = 0;
      if (job.kind === "compress-image" && bytes.length >= file.bytes.length) {
        // A compressor must never hand back something bigger than it was given: return the
        // original, unchanged, and say so.
        out.push({ name: file.name, bytes: file.bytes });
        keptOriginal++;
      } else {
        out.push({ name, bytes });
      }
    } catch {
      return { ok: false, code: "corrupt", name: file.name };
    }
  }
  onProgress(files.length, files.length);
  return {
    ok: true,
    files: out,
    inBytes,
    outBytes: out.reduce((n, f) => n + f.bytes.length, 0),
    scaled,
    ...(keptOriginal ? { keptOriginal } : {}),
  };
}

/** Decode one image for the crop tool's preview (single-file, interactive). */
export async function decodeForPreview(file: FileIn): Promise<Decoded | JobResult> {
  return decode(file);
}
