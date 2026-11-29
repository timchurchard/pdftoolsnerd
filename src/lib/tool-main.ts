// The tool interface, shared by every tool component. The markup is rendered by the components
// (FileDrop.astro and the option blocks); this file drives it. All wording comes from the locale
// content in src/core, and nothing here touches the network: files go to the worker by
// postMessage and results come back the same way.
import { formatBytes, parsePageRange, pdftoolsContent, savedText, uniqueNames, zipFileName, type UiText } from "../core/index";
import { zipSync } from "fflate";
import { inspectPdf, rasterizePdfToJpegs, renderPdfToImages, warmPdfjs } from "./pdfjs-main";
import { runImageJob, type ImageJob } from "./imageops";
import type { Job, JobResult, WorkerOut } from "./jobs";

interface Item {
  id: number;
  file: File;
  /** Read once and handed to the worker by transfer; re-read from the File if another run needs it. */
  bytes: Uint8Array | null;
  rotation: number;
  /** Mirror flips (rotate-image family only). */
  flipH: boolean;
  flipV: boolean;
  preview: string | null;
  pages: number | null; // PDF page count, once inspected
}

const SOFT_SIZE_BYTES = 100 * 1000 * 1000;
const SOFT_PAGE_COUNT = 300;

function runJob(job: Job, onProgress: (done: number, total: number) => void): Promise<JobResult | "cancelled"> {
  const worker = new Worker(new URL("./pdftools.worker.ts", import.meta.url), { type: "module" });
  const id = 1;
  return new Promise((resolve) => {
    const finish = (result: JobResult | "cancelled"): void => {
      worker.terminate();
      resolve(result);
    };
    worker.addEventListener("message", (ev: MessageEvent<WorkerOut>) => {
      const msg = ev.data;
      if (msg.id !== id) return;
      if (msg.type === "progress") onProgress(msg.done, msg.total);
      else finish(msg.result);
    });
    // A worker that can't start (a stale file after a deploy) or that crashes sends no result, so
    // without these two the page would wait for ever.
    worker.addEventListener("error", () => finish({ ok: false, code: "generic" }));
    worker.addEventListener("messageerror", () => finish({ ok: false, code: "generic" }));
    const transfer: Transferable[] = [];
    const takeBytes = (b?: Uint8Array | null): Uint8Array | null => {
      if (b) transfer.push(b.buffer as ArrayBuffer);
      return b ?? null;
    };
    if (job.kind === "images-to-pdf" || job.kind === "merge") {
      job.files = job.files.map((f) => ({ ...f, bytes: takeBytes(f.bytes) as Uint8Array }));
    } else if (job.kind === "compress-assemble") {
      job.pages = job.pages.map((p) => ({ ...p, bytes: takeBytes(p.bytes) as Uint8Array }));
    } else if ("file" in job) {
      job.file.bytes = takeBytes(job.file.bytes) as Uint8Array;
    }
    try {
      worker.postMessage({ id, job }, transfer);
    } catch {
      finish({ ok: false, code: "generic" });
      return;
    }
    runJob.cancel = () => finish("cancelled");
  });
}
// Set while a job runs, so the cancel button can reach it.
runJob.cancel = (): void => {};

/**
 * The privacy page promises the tools keep working with the Wi-Fi off once the page has loaded.
 * The worker and pdf.js are separate files that would otherwise be fetched at first use, so when
 * the browser is idle, load the ones this tool will need while the connection is there.
 */
function warmUp(family: string): void {
  const needsWorker = !["pdf-to-images", "convert", "resize", "compress-image", "rotate-image", "crop"].includes(family);
  const needsPdfjs = ["pdf-to-images", "merge", "split", "rotate", "organise", "compress"].includes(family);
  const start = (): void => {
    if (needsWorker) {
      // A job the worker doesn't know gets a plain "no" back, which is all this needs: the script
      // and the libraries it imports are now in the browser's hands.
      const w = new Worker(new URL("./pdftools.worker.ts", import.meta.url), { type: "module" });
      w.addEventListener("message", () => w.terminate());
      w.addEventListener("error", () => w.terminate());
      w.postMessage({ id: 0, job: { kind: "inspect", file: { name: "warm-up.pdf", bytes: new Uint8Array(0) } } });
    }
    if (needsPdfjs) void warmPdfjs().catch(() => {});
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 4000 });
  else setTimeout(start, 1500);
}

async function readBytes(item: Item): Promise<Uint8Array> {
  if (!item.bytes) item.bytes = new Uint8Array(await item.file.arrayBuffer());
  return item.bytes;
}

export function mountTool(root: HTMLElement): void {
  const family = root.dataset.family!;
  const mode = root.dataset.mode ?? "";
  const locale = root.dataset.locale ?? "en";
  const wantsImages =
    family === "images-to-pdf" || family === "convert" || family === "resize" || family === "compress-image" || family === "rotate-image";
  const multiple = family === "images-to-pdf" || family === "merge" || wantsImages;
  const turnsPerItem = wantsImages || family === "merge";
  const flipsPerItem = family === "rotate-image";
  const ui = pdftoolsContent(locale).ui as UiText;

  const $ = <T extends Element = Element>(role: string): T => root.querySelector(`[data-role="${role}"]`) as unknown as T;
  const input = $<HTMLInputElement>("file-input");
  const listEl = $<HTMLElement>("list");
  const warningEl = $<HTMLElement>("warning");
  const errorEl = $<HTMLElement>("error");
  const runBtn = $<HTMLButtonElement>("run");
  const cancelBtn = $<HTMLButtonElement>("cancel");
  const progressWrap = $<HTMLElement>("progress");
  const bar = $<HTMLProgressElement>("bar");
  const progressText = $<HTMLElement>("progress-text");
  const resultsEl = $<HTMLElement>("results");

  runBtn.textContent = root.dataset.action ?? runBtn.textContent;
  let items: Item[] = [];
  let nextId = 1;
  let running = false;
  const outUrls: string[] = [];

  const setError = (msg: string | null): void => {
    errorEl.hidden = !msg;
    errorEl.textContent = msg ?? "";
  };
  const setWarning = (msg: string | null): void => {
    warningEl.hidden = !msg;
    warningEl.textContent = msg ?? "";
  };

  const errorMessage = (result: JobResult): string => {
    if (result.ok) return ui.errors.somethingWentWrong;
    switch (result.code) {
      case "notPdf": return ui.errors.notPdf(result.name ?? "");
      case "notImage": return ui.errors.notImage(result.name ?? "");
      case "corrupt": return ui.errors.corrupt(result.name ?? "");
      case "encrypted": return ui.errors.encrypted(result.name ?? "");
      default: return ui.errors.somethingWentWrong;
    }
  };

  // --- the file list ---

  const renderList = (): void => {
    if (!multiple && items.length === 0) {
      listEl.hidden = true;
      listEl.replaceChildren();
      runBtn.disabled = true;
      updateWarnings();
      return;
    }
    listEl.hidden = false;
    listEl.replaceChildren(
      ...items.map((item, i) => {
        const li = document.createElement("li");
        li.dataset.index = String(i);
        if (multiple) {
          const thumb = document.createElement("div");
          thumb.className = "thumb";
          if (item.preview) {
            const img = document.createElement("img");
            img.src = item.preview;
            img.alt = "";
            thumb.append(img);
          } else {
            const icon = document.createElement("span");
            icon.className = "pdficon";
            icon.role = "img";
            icon.ariaLabel = ui.files.pdfIcon;
            icon.textContent = "📄";
            thumb.append(icon);
          }
          // Show the turn and mirror state on the card itself, so the buttons visibly do something.
          // Same order as the canvas code: mirror first, then turn.
          const visual = thumb.firstElementChild as HTMLElement;
          const sx = item.flipH ? -1 : 1;
          const sy = item.flipV ? -1 : 1;
          if (item.rotation || item.flipH || item.flipV) {
            visual.style.transform = `rotate(${item.rotation}deg) scale(${sx}, ${sy})`;
          }
          li.append(thumb);
        }
        const meta = document.createElement("div");
        meta.className = "meta";
        const name = document.createElement("span");
        name.className = "name";
        name.textContent = item.file.name;
        const size = document.createElement("span");
        size.className = "size";
        size.textContent = `(${item.pages !== null ? ui.files.pages(item.pages) : formatBytes(item.file.size)})`;
        meta.append(name, " ", size);
        li.append(meta);
        const btns = document.createElement("div");
        btns.className = "itembtns";
        const addBtn = (action: string, label: string, text: string, disabled = false): void => {
          const b = document.createElement("button");
          b.type = "button";
          b.dataset.action = action;
          b.ariaLabel = label;
          b.textContent = text;
          b.disabled = disabled;
          btns.append(b);
        };
        if (multiple) {
          addBtn("up", ui.files.moveUp, "↑", i === 0);
          addBtn("down", ui.files.moveDown, "↓", i === items.length - 1);
        }
        if (turnsPerItem) {
          addBtn("left", ui.files.rotateLeft, "⟲");
          addBtn("right", ui.files.rotateRight, "⟳");
        }
        if (flipsPerItem) {
          addBtn("fliph", ui.options.flipHorizontal, "⇋");
          addBtn("flipv", ui.options.flipVertical, "⇵");
        }
        addBtn("remove", ui.files.remove, "✕");
        li.append(btns);
        return li;
      }),
    );
    runBtn.disabled = items.length === 0 || running;
    updateWarnings();
  };

  const updateWarnings = (): void => {
    const total = items.reduce((n, it) => n + it.file.size, 0);
    const pages = items.reduce((n, it) => n + (it.pages ?? 0), 0);
    if (total > SOFT_SIZE_BYTES) setWarning(ui.errors.bigJob(formatBytes(total)));
    else if (pages > SOFT_PAGE_COUNT) setWarning(ui.errors.manyPages(pages));
    else setWarning(null);
  };

  const addFiles = async (files: FileList | File[]): Promise<void> => {
    setError(null);
    // Every problem in this drop is reported, not just the last, and a bad file never stops the
    // good ones next to it from being added.
    const problems: string[] = [];
    for (const file of Array.from(files)) {
      let okType: boolean;
      let rejection: string | null = null;
      if (wantsImages) {
        // Images to PDF takes JPG, PNG and WebP only (an SVG is a drawing, not a picture PDF can embed).
        const imageTypes = family === "images-to-pdf" ? /\.(jpe?g|png|webp)$/i : /\.(jpe?g|png|webp|svg)$/i;
        const imageMimes = family === "images-to-pdf" ? /^image\/(png|jpeg|webp)$/ : /^image\/(png|jpeg|webp|svg\+xml)$/;
        const isAnyImage = imageTypes.test(file.name) || imageMimes.test(file.type);
        // One-format pages take exactly that format; the names of the formats come from the content.
        const oneKindPages: Record<string, { suffix: RegExp; kind: keyof UiText["errors"]["formatNames"] }> = {
          "png-to-jpg": { suffix: /\.png$/i, kind: "png" },
          "jpg-to-png": { suffix: /\.jpe?g$/i, kind: "jpg" },
          "webp-to-jpg": { suffix: /\.webp$/i, kind: "webp" },
          "webp-to-png": { suffix: /\.webp$/i, kind: "webp" },
          "svg-to-png": { suffix: /\.svg$/i, kind: "svg" },
        };
        const oneKind = family === "convert" && mode !== "any" ? oneKindPages[mode] : undefined;
        if (oneKind) {
          okType = oneKind.suffix.test(file.name);
          if (!okType) rejection = ui.errors.wrongFormat(file.name, ui.errors.formatNames[oneKind.kind]);
        } else {
          okType = isAnyImage;
          if (!okType) rejection = ui.errors.notImage(file.name);
        }
      } else {
        okType = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
      }
      if (!okType) {
        problems.push(rejection ?? (wantsImages ? ui.errors.notImage(file.name) : ui.errors.notPdf(file.name)));
        continue;
      }
      const item: Item = {
        id: nextId++,
        file,
        bytes: null,
        rotation: 0,
        flipH: false,
        flipV: false,
        preview: wantsImages ? URL.createObjectURL(file) : null,
        pages: null,
      };
      if (!wantsImages) {
        // Open it once straight away, so a password-protected or damaged PDF is caught before the
        // big button is pressed, and so the page count can be shown. pdf.js runs on the main thread.
        // Only a file that opens is added to the list.
        const result = await inspectPdf({ name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) });
        if (!result.ok) {
          problems.push(errorMessage(result));
          continue;
        }
        item.pages = result.pageCount ?? null;
      }
      if (!multiple) {
        for (const old of items) if (old.preview) URL.revokeObjectURL(old.preview);
        items = [item];
      } else {
        items.push(item);
      }
    }
    if (problems.length) setError(problems.join(" "));
    renderList();
  };

  listEl.addEventListener("click", (ev) => {
    const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>("button[data-action]");
    if (!btn) return;
    const li = btn.closest("li")!;
    const i = Number(li.dataset.index);
    const action = btn.dataset.action;
    const item = items[i]!;
    if (action === "remove") {
      if (item.preview) URL.revokeObjectURL(item.preview);
      items = items.filter((it) => it !== item);
    } else if (action === "up" && i > 0) {
      items.splice(i - 1, 0, items.splice(i, 1)[0]!);
    } else if (action === "down" && i < items.length - 1) {
      items.splice(i + 1, 0, items.splice(i, 1)[0]!);
    } else if (action === "left") {
      item.rotation = (item.rotation + 270) % 360;
    } else if (action === "right") {
      item.rotation = (item.rotation + 90) % 360;
    } else if (action === "fliph") {
      item.flipH = !item.flipH;
    } else if (action === "flipv") {
      item.flipV = !item.flipV;
    }
    renderList();
  });

  $("clear")?.addEventListener("click", () => {
    for (const it of items) if (it.preview) URL.revokeObjectURL(it.preview);
    items = [];
    input.value = "";
    setError(null);
    renderList();
  });

  input.addEventListener("change", () => {
    if (input.files?.length) void addFiles(input.files);
    input.value = "";
  });

  const dropzone = $<HTMLElement>("dropzone");
  dropzone.addEventListener("dragover", (e: DragEvent) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
  dropzone.addEventListener("drop", (e: DragEvent) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer?.files.length) void addFiles(e.dataTransfer.files);
  });
  $("pick").addEventListener("click", () => input.click());

  // --- options ---

  const opt = <T extends HTMLElement>(name: string): T | null => root.querySelector(`[data-opt="${name}"]`) as T | null;
  const optValue = (name: string): string | null => {
    const el = opt(name);
    if (!el) return null;
    if (el instanceof HTMLInputElement && el.type === "radio") {
      const checked = root.querySelector<HTMLInputElement>(`input[type="radio"][data-opt="${name}"]:checked`);
      return checked?.value ?? null;
    }
    return (el as unknown as HTMLInputElement).value ?? null;
  };

  // Option blocks that only matter for some settings ("the pages I choose" and friends).
  const refreshVisible = (): void => {
    for (const el of root.querySelectorAll<HTMLElement>("[data-show-when]")) {
      const [name, value] = el.dataset.showWhen!.split("=");
      el.hidden = optValue(name ?? "") !== value;
    }
  };
  for (const el of root.querySelectorAll("input[type='radio'], select[data-opt]")) el.addEventListener("change", refreshVisible);
  refreshVisible();

  /**
   * The pages chosen in the Pages box, as zero-based indexes.
   * null = the box is empty, meaning every page. undefined = the input was bad and the error is
   * already shown. [] = every page as well (used when the page count isn't known yet).
   */
  const pageSelection = (): number[] | null | undefined => {
    const text = (optValue("pages") ?? "").trim();
    if (!text) return null;
    const parsed = parsePageRange(text, items[0]?.pages ?? 0);
    if (!parsed.ok) {
      setError(parsed.error);
      return undefined;
    }
    setError(null);
    return parsed.pages;
  };

  /** The plain-words error for "you chose this mode but typed no pages" (reuses the parser's message). */
  const noPagesError = (): void => {
    const r = parsePageRange("", items[0]?.pages ?? 0);
    if (!r.ok) setError(r.error);
  };

  // --- running ---

  const setRunning = (isRunning: boolean): void => {
    running = isRunning;
    runBtn.disabled = isRunning || items.length === 0;
    cancelBtn.hidden = !isRunning;
    progressWrap.hidden = !isRunning;
    for (const el of root.querySelectorAll<HTMLSelectElement | HTMLInputElement>("select, input")) el.disabled = isRunning;
  };

  const showProgress = (done: number, total: number): void => {
    bar.value = total ? done / total : 0;
    bar.max = 1;
    progressText.textContent = `${ui.progress.working} ${done} / ${total}`;
  };

  // Only the tools whose point is a smaller or different-size file say "saved N%"; for merge, split,
  // rotate and the rest, "no saving" would only suggest something went wrong.
  const showsSaving = family === "compress" || family === "compress-image" || family === "convert" || family === "resize";

  const showResults = (result: Extract<JobResult, { ok: true }>): void => {
    const inBytes = result.inBytes ?? items.reduce((n, it) => n + it.file.size, 0);
    const outBytes = result.outBytes ?? result.files.reduce((n, f) => n + f.bytes.length, 0);
    // Two outputs can end up with the same name (photo.png and photo.webp both becoming photo.jpg);
    // a zip would silently keep only one, so every name is made unique first.
    const names = uniqueNames(result.files.map((f) => f.name));
    const files = result.files.map((f, i) => ({ name: names[i]!, bytes: f.bytes }));
    resultsEl.replaceChildren();
    const summary = document.createElement("p");
    if (showsSaving && inBytes > 0) {
      summary.textContent = ui.progress.savedText
        .replace("{before}", formatBytes(inBytes))
        .replace("{after}", formatBytes(outBytes))
        .replace("{saved}", savedText(inBytes, outBytes));
    } else {
      summary.textContent = ui.progress.multiSummary(files.length, formatBytes(outBytes));
    }
    resultsEl.append(summary);
    for (const note of [result.keptOriginal ? ui.progress.keptOriginal : null, result.scaled ? ui.progress.scaledNote : null]) {
      if (!note) continue;
      const p = document.createElement("p");
      p.className = "result-note";
      p.textContent = note;
      resultsEl.append(p);
    }
    if (files.length <= 12) {
      for (const f of files) {
        const url = URL.createObjectURL(new Blob([f.bytes as BlobPart], { type: "application/octet-stream" }));
        outUrls.push(url);
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = url;
        a.download = f.name;
        a.textContent = `${ui.progress.download} ${f.name} (${formatBytes(f.bytes.length)})`;
        p.append(a);
        resultsEl.append(p);
      }
    }
    if (files.length > 1) {
      const zipBtn = document.createElement("button");
      zipBtn.type = "button";
      zipBtn.dataset.role = "zip";
      zipBtn.textContent = ui.progress.downloadZip;
      zipBtn.addEventListener("click", () => {
        const zip = zipSync(Object.fromEntries(files.map((f) => [f.name, f.bytes])));
        const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: "application/zip" }));
        outUrls.push(url);
        const a = document.createElement("a");
        a.href = url;
        a.download = zipFileName(files[0]?.name ?? "download");
        a.click();
      });
      resultsEl.append(zipBtn);
    }
    const startBtn = document.createElement("button");
    startBtn.type = "button";
    startBtn.textContent = ui.progress.startOver;
    startBtn.addEventListener("click", reset);
    resultsEl.append(startBtn);
    resultsEl.hidden = false;
  };

  const reset = (): void => {
    for (const url of outUrls.splice(0)) URL.revokeObjectURL(url);
    resultsEl.hidden = true;
    resultsEl.replaceChildren();
    for (const it of items) it.bytes = null;
    renderList();
  };

  const imageFiles = async (): Promise<{ name: string; bytes: Uint8Array }[]> => {
    const files = [];
    for (const it of items) files.push({ name: it.file.name, bytes: await readBytes(it) });
    return files;
  };
  const numberOpt = (name: string, fallback: number): number => {
    const v = Number(optValue(name));
    return Number.isFinite(v) ? v : fallback;
  };

  const buildJob = async (): Promise<Job | ImageJob | null> => {
    switch (family) {
      case "images-to-pdf": {
        const files = [];
        for (const it of items) files.push({ name: it.file.name, bytes: await readBytes(it) });
        return {
          kind: "images-to-pdf",
          files,
          rotations: items.map((it) => it.rotation),
          options: {
            pageSize: (optValue("pagesize") ?? "a4") as "a4" | "letter" | "fit",
            orientation: (optValue("orientation") ?? "auto") as "auto" | "portrait" | "landscape",
            margin: (optValue("margin") ?? "none") as "none" | "small" | "big",
            fit: (optValue("fit") ?? "fit") as "fit" | "fill",
          },
        };
      }
      case "pdf-to-images": {
        const pages = pageSelection();
        if (pages === undefined) return null;
        const it = items[0]!;
        return {
          kind: "pdf-to-images",
          file: { name: it.file.name, bytes: await readBytes(it) },
          options: {
            format: mode === "png" ? "png" : "jpeg",
            scale: optValue("scale") === "2" ? 2 : 1,
            quality: Number(optValue("quality") ?? "0.85"),
            ...(pages ? { pages } : {}), // null or [] means every page
          },
        };
      }
      case "merge": {
        const files = [];
        for (const it of items) files.push({ name: it.file.name, bytes: await readBytes(it) });
        return { kind: "merge", files, rotations: items.map((it) => it.rotation) };
      }
      case "split": {
        const it = items[0]!;
        if (optValue("splitmode") === "extract") {
          const pages = pageSelection();
          if (pages === undefined) return null;
          if (!pages) {
            noPagesError(); // extracting nothing from an empty box helps nobody
            return null;
          }
          return { kind: "extract-pages", file: { name: it.file.name, bytes: await readBytes(it) }, pages };
        }
        return { kind: "split-pages", file: { name: it.file.name, bytes: await readBytes(it) } };
      }
      case "rotate": {
        const it = items[0]!;
        let pages: number[] | null = null;
        if (optValue("which") === "chosen") {
          const chosen = pageSelection();
          if (chosen === undefined) return null;
          if (!chosen) {
            noPagesError();
            return null;
          }
          pages = chosen;
        }
        return {
          kind: "rotate",
          file: { name: it.file.name, bytes: await readBytes(it) },
          pages,
          degrees: Number(optValue("degrees") ?? "90"),
        };
      }
      case "organise": {
        const it = items[0]!;
        const pages = pageSelection();
        if (pages === undefined) return null;
        if (!pages) {
          noPagesError(); // deleting no pages makes an identical file; ask for pages instead
          return null;
        }
        const keepPages = allBut(pages, it.pages ?? 0);
        if (keepPages.length === 0) {
          setError(ui.errors.deleteAll); // a PDF with no pages isn't a PDF
          return null;
        }
        return { kind: "organise", file: { name: it.file.name, bytes: await readBytes(it) }, keep: keepPages };
      }
      case "convert": {
        const format = mode === "any"
          ? optValue("format") === "png" ? ("png" as const) : optValue("format") === "webp" ? ("webp" as const) : ("jpeg" as const)
          : mode.endsWith("-to-png") ? ("png" as const) : ("jpeg" as const);
        return {
          kind: "convert",
          files: await imageFiles(),
          format,
          quality: numberOpt("quality", 0.85),
          background: optValue("background") ?? "#ffffff",
        };
      }
      case "resize": {
        const fitMode = optValue("resizemode") === "fit";
        const job: ImageJob = {
          kind: "resize",
          files: await imageFiles(),
          ...(fitMode
            ? { maxWidth: numberOpt("maxwidth", 0) || undefined, maxHeight: numberOpt("maxheight", 0) || undefined }
            : { percent: numberOpt("percent", 100) }),
        };
        return job;
      }
      case "compress-image": {
        const chosen = optValue("format") ?? "keep";
        const format = chosen === "jpeg" ? ("jpeg" as const) : chosen === "webp" ? ("webp" as const) : ("keep" as const);
        return {
          kind: "compress-image",
          files: await imageFiles(),
          format,
          quality: numberOpt("quality", 0.75),
          background: optValue("background") ?? "#ffffff",
        };
      }
      case "rotate-image": {
        return {
          kind: "rotate-image",
          files: await imageFiles(),
          rotations: items.map((it) => it.rotation),
          flips: items.map((it) => ({ horizontal: it.flipH, vertical: it.flipV })),
        };
      }
      case "compress": {
        const it = items[0]!;
        if (optValue("compressmode") === "lossless") {
          return { kind: "compress-lossless", file: { name: it.file.name, bytes: await readBytes(it) } };
        }
        return {
          kind: "compress-rasterize",
          file: { name: it.file.name, bytes: await readBytes(it) },
          options: {
            scale: optValue("scale") === "2" ? (2 as const) : (1 as const),
            quality: numberOpt("quality", 0.75),
          },
        };
      }
      default:
        return null;
    }
  };

  const allBut = (remove: number[], total: number): number[] => {
    const gone = new Set(remove);
    return Array.from({ length: total }, (_, i) => i).filter((i) => !gone.has(i));
  };

  let mainJobActive = false;
  let mainCancel = false;

  /** Run one job where it belongs: pdf.js and canvas work on the main thread, pdf-lib work in the worker. */
  const execute = async (job: Job | ImageJob): Promise<JobResult | "cancelled"> => {
    mainCancel = false;
    if (job.kind === "pdf-to-images") {
      // pdf.js's renderer needs a DOM canvas, so this one job runs on the main thread; its own
      // worker still does the parsing. Cancellation is a flag checked between pages.
      mainJobActive = true;
      return renderPdfToImages(job.file, job.options, showProgress, () => mainCancel);
    }
    if (job.kind === "convert" || job.kind === "resize" || job.kind === "compress-image" || job.kind === "rotate-image") {
      // The image tools draw to a DOM canvas too; files are decoded off-thread by the browser and
      // the loop yields between files. Cancellation is checked between files.
      mainJobActive = true;
      return runImageJob(job, showProgress, () => mainCancel);
    }
    if (job.kind === "compress-rasterize") {
      // Compress, "text becomes images" mode: pdf.js renders the pages here, then the worker
      // rebuilds the PDF around the JPEGs.
      mainJobActive = true;
      const pages = await rasterizePdfToJpegs(job.file, job.options, showProgress, () => mainCancel);
      mainJobActive = false;
      if (pages === "cancelled") return "cancelled";
      if (!("pages" in pages)) return pages;
      const assembled = await runJob(
        { kind: "compress-assemble", pages: pages.pages, inBytes: job.file.bytes.length, firstName: job.file.name },
        showProgress,
      );
      if (assembled === "cancelled" || !assembled.ok) return assembled;
      if (pages.scaled) assembled.scaled = true;
      if ((assembled.outBytes ?? 0) >= job.file.bytes.length) {
        // Re-drawing the pages as photos made it bigger (usual for a PDF that is mostly text):
        // hand back the original rather than a worse file.
        return {
          ok: true,
          files: [{ name: job.file.name, bytes: job.file.bytes }],
          inBytes: job.file.bytes.length,
          outBytes: job.file.bytes.length,
          keptOriginal: 1,
        };
      }
      return assembled;
    }
    // Everything else is a worker (pdf-lib) job. The crop family has its own page module.
    return runJob(job as Job, showProgress);
  };

  const go = async (): Promise<void> => {
    if (running || items.length === 0) return;
    setError(null);
    try {
      const job = await buildJob();
      if (!job) return;
      setRunning(true);
      showProgress(0, 1);
      resultsEl.hidden = true;
      const result = await execute(job);
      if (result === "cancelled") {
        progressText.textContent = "";
        return;
      }
      if (!result.ok) {
        setError(errorMessage(result));
        progressText.textContent = "";
        return;
      }
      progressText.textContent = ui.progress.done;
      showResults(result);
    } catch {
      // Whatever went wrong (a page that won't render, a canvas the browser refused), the page must
      // come back to a usable state with a plain message, never sit "working" for ever.
      setError(ui.errors.somethingWentWrong);
      progressText.textContent = "";
    } finally {
      mainJobActive = false;
      setRunning(false);
      // Worker jobs take the file bytes by transfer, which empties them here, so every outcome
      // (done, failed, cancelled) has to drop them and re-read the File next time.
      for (const it of items) it.bytes = null;
    }
  };

  runBtn.addEventListener("click", () => void go());
  cancelBtn.addEventListener("click", () => {
    if (mainJobActive) mainCancel = true;
    else runJob.cancel();
  });

  renderList();
  warmUp(family);
}
