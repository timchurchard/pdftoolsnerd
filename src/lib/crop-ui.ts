// The crop tool's interactive box: drag on the picture (or type the pixels to cut), then crop.
// The crop itself goes through lib/imageops.ts like every other image job. One file at a time,
// because the box is the thing being adjusted.
import { IOS_CANVAS_PIXEL_LIMIT, cropRect, formatBytes, insetsForRect, pdftoolsContent, savedText, type UiText } from "../core/index";
import { decodeForPreview, runImageJob, type ImageJob } from "./imageops";
import type { FileIn, JobResult } from "./jobs";

export function mountCrop(root: HTMLElement): void {
  const locale = root.dataset.locale ?? "en";
  const ui = pdftoolsContent(locale).ui as UiText;
  const action = root.dataset.action ?? "";
  const accept = root.dataset.accept ?? "image/*";

  const $ = <T extends Element = Element>(role: string): T => root.querySelector(`[data-role="${role}"]`) as unknown as T;
  const pick = $<HTMLButtonElement>("pick");
  const input = $<HTMLInputElement>("file-input");
  const stage = $<HTMLElement>("stage");
  const canvas = $<HTMLCanvasElement>("canvas");
  const overlay = $<HTMLElement>("overlay");
  const inputs = {
    left: $<HTMLInputElement>("in-left"),
    top: $<HTMLInputElement>("in-top"),
    right: $<HTMLInputElement>("in-right"),
    bottom: $<HTMLInputElement>("in-bottom"),
  };
  const sizeOut = $<HTMLElement>("size-out");
  const resetBtn = $<HTMLButtonElement>("crop-reset");
  const runBtn = $<HTMLButtonElement>("run");
  const errorEl = $<HTMLElement>("error");
  const resultsEl = $<HTMLElement>("results");
  input.accept = accept;

  let file: File | null = null;
  let fileIn: FileIn | null = null;
  let imgW = 0;
  let imgH = 0;
  let displayScale = 1;
  let sel = { x: 0, y: 0, width: 0, height: 0 }; // in image pixels; width/height 0 = nothing selected yet
  let running = false;

  const setError = (msg: string | null): void => {
    errorEl.hidden = !msg;
    errorEl.textContent = msg ?? "";
  };

  const insets = () =>
    sel.width && sel.height
      ? insetsForRect(imgW, imgH, sel)
      : { left: 0, top: 0, right: 0, bottom: 0 };

  const syncInputs = (): void => {
    const i = insets();
    inputs.left.value = String(i.left);
    inputs.top.value = String(i.top);
    inputs.right.value = String(i.right);
    inputs.bottom.value = String(i.bottom);
    const r = cropRect(imgW, imgH, i);
    sizeOut.textContent = r.ok ? `${r.width} × ${r.height} px` : "—";
    runBtn.disabled = !file || running || !r.ok || (i.left + i.top + i.right + i.bottom === 0);
  };

  // The image is drawn once onto the canvas when loaded; redraw() only handles the dim and the box.
  const redraw = (): void => {
    if (!file) return;
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(bakedCanvas, 0, 0, w, h);
    const i = insets();
    const sx = displayScale;
    const keep = i.left + i.right + i.top + i.bottom > 0;
    if (keep) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.fillRect(0, 0, w, i.top * sx);
      ctx.fillRect(0, h - i.bottom * sx, w, i.bottom * sx);
      ctx.fillRect(0, i.top * sx, i.left * sx, h - (i.top + i.bottom) * sx);
      ctx.fillRect(w - i.right * sx, i.top * sx, i.right * sx, h - (i.top + i.bottom) * sx);
      ctx.strokeStyle = "currentColor";
      ctx.lineWidth = 2;
      ctx.strokeRect(i.left * sx + 1, i.top * sx + 1, w - (i.left + i.right) * sx - 2, h - (i.top + i.bottom) * sx - 2);
    }
  };

  // A second canvas holds the plain image (drawn with the EXIF orientation applied), so redraw()
  // never has to re-decode it.
  let bakedCanvas: HTMLCanvasElement = document.createElement("canvas");

  const loadFile = async (): Promise<void> => {
    if (!file) return;
    setError(null);
    resultsEl.hidden = true;
    runBtn.disabled = true;
    const bytes = new Uint8Array(await file.arrayBuffer());
    fileIn = { name: file.name, bytes };
    const decoded = await decodeForPreview(fileIn);
    if (!("source" in decoded)) {
      file = null;
      fileIn = null;
      stage.hidden = true;
      runBtn.disabled = true;
      const r = decoded as JobResult;
      setError(r.ok ? ui.errors.somethingWentWrong : r.code === "notImage" ? ui.errors.notImage(r.name ?? "") : ui.errors.corrupt(r.name ?? ""));
      return;
    }
    imgW = decoded.width;
    imgH = decoded.height;
    // The preview must fit the width AND the browser's pixel limit: a very tall image at 640 wide
    // could still be more pixels than a canvas may hold.
    const maxW = Math.min(640, stage.clientWidth || 640);
    const limit = Math.sqrt(IOS_CANVAS_PIXEL_LIMIT / (imgW * imgH));
    displayScale = Math.min(1, maxW / imgW, limit);
    canvas.width = Math.max(1, Math.round(imgW * displayScale));
    canvas.height = Math.max(1, Math.round(imgH * displayScale));
    bakedCanvas = document.createElement("canvas");
    bakedCanvas.width = canvas.width;
    bakedCanvas.height = canvas.height;
    const bctx = bakedCanvas.getContext("2d")!;
    bctx.drawImage(decoded.source, 0, 0, bakedCanvas.width, bakedCanvas.height);
    if ("close" in decoded.source) decoded.source.close();
    sel = { x: 0, y: 0, width: 0, height: 0 };
    stage.hidden = false;
    redraw();
    syncInputs();
    runBtn.disabled = false;
  };

  pick.addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    file = input.files?.[0] ?? null;
    input.value = "";
    void loadFile();
  });

  // Drag a new box (pointer events cover mouse and touch).
  let dragging = false;
  const toImage = (ev: PointerEvent): { x: number; y: number } => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(((ev.clientX - rect.left) / rect.width) * imgW, imgW)),
      y: Math.max(0, Math.min(((ev.clientY - rect.top) / rect.height) * imgH, imgH)),
    };
  };
  overlay.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    overlay.setPointerCapture(ev.pointerId);
    dragging = true;
    const p = toImage(ev);
    sel = { x: p.x, y: p.y, width: 0, height: 0 };
  });
  overlay.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    const p = toImage(ev);
    sel = {
      x: Math.min(sel.x, p.x),
      y: Math.min(sel.y, p.y),
      width: Math.abs(p.x - sel.x),
      height: Math.abs(p.y - sel.y),
    };
    redraw();
    syncInputs();
  });
  overlay.addEventListener("pointerup", () => {
    dragging = false;
    if (sel.width < 4 || sel.height < 4) {
      sel = { x: 0, y: 0, width: 0, height: 0 }; // a slip of the finger shouldn't crop to nothing
    }
    redraw();
    syncInputs();
  });

  // Keyboard: arrows nudge the box, with Shift for bigger steps.
  overlay.addEventListener("keydown", (ev) => {
    if (!sel.width || !sel.height) return;
    const step = ev.shiftKey ? 10 : 1;
    let moved = true;
    if (ev.key === "ArrowLeft") sel = { ...sel, x: Math.max(0, sel.x - step) };
    else if (ev.key === "ArrowRight") sel = { ...sel, x: Math.min(imgW - sel.width, sel.x + step) };
    else if (ev.key === "ArrowUp") sel = { ...sel, y: Math.max(0, sel.y - step) };
    else if (ev.key === "ArrowDown") sel = { ...sel, y: Math.min(imgH - sel.height, sel.y + step) };
    else moved = false;
    if (moved) {
      ev.preventDefault();
      redraw();
      syncInputs();
    }
  });

  for (const [key, el] of Object.entries(inputs)) {
    el.addEventListener("input", () => {
      if (!file) return;
      const value = (n: string) => Math.max(0, Math.min(Number.isFinite(Number(n)) ? Math.floor(Number(n)) : 0, 100000));
      const insets = {
        left: value(inputs.left.value),
        top: value(inputs.top.value),
        right: value(inputs.right.value),
        bottom: value(inputs.bottom.value),
      };
      const r = cropRect(imgW, imgH, insets);
      if (r.ok) sel = { x: r.x, y: r.y, width: r.width, height: r.height };
      setError(r.ok ? null : r.error);
      redraw();
      syncInputs();
      void key; // the inputs are read together, not one at a time
    });
  }

  resetBtn.addEventListener("click", () => {
    sel = { x: 0, y: 0, width: 0, height: 0 };
    redraw();
    syncInputs();
  });

  const showResults = (result: Extract<JobResult, { ok: true }>): void => {
    const f = result.files[0];
    if (!f) return;
    const url = URL.createObjectURL(new Blob([f.bytes as BlobPart], { type: "application/octet-stream" }));
    resultsEl.replaceChildren();
    const summary = document.createElement("p");
    const inBytes = result.inBytes ?? fileIn?.bytes.length ?? 0;
    const outBytes = result.outBytes ?? f.bytes.length;
    summary.textContent = ui.progress.savedText
      .replace("{before}", formatBytes(inBytes))
      .replace("{after}", formatBytes(outBytes))
      .replace("{saved}", savedText(inBytes, outBytes));
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = url;
    a.download = f.name;
    a.textContent = `${ui.progress.download} ${f.name} (${formatBytes(f.bytes.length)})`;
    p.append(a);
    resultsEl.append(summary, p);
    resultsEl.hidden = false;
  };

  runBtn.textContent = action;
  runBtn.addEventListener("click", async () => {
    if (!file || !fileIn || running) return;
    running = true;
    runBtn.disabled = true;
    setError(null);
    try {
      const job: ImageJob = { kind: "crop", file: fileIn, insets: insets() };
      const result = await runImageJob(job, () => {}, () => false);
      if (result === "cancelled") return;
      if (!result.ok) {
        setError(
          result.code === "notImage"
            ? ui.errors.notImage(result.name ?? "")
            : result.code === "corrupt"
              ? ui.errors.corrupt(result.name ?? "")
              : ui.errors.somethingWentWrong,
        );
      } else {
        showResults(result);
      }
    } finally {
      running = false;
      runBtn.disabled = !file;
      syncInputs();
    }
  });

  // Nothing left to set up.
}
