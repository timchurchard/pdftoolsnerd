// Download file names: base names, "-page-3" and "-merged" style suffixes.
// Pure string work, no DOM. Names keep their unicode; folders and any extension are
// handled, and a name with no usable base falls back to "file".

export function stripFolder(fileName: string): string {
  const parts = String(fileName ?? "").split(/[\\/]/);
  return parts[parts.length - 1] ?? "";
}

/** "docs/report.pdf" -> "report"; "scan.v2.png" -> "scan.v2"; "notes" -> "notes". */
export function baseName(fileName: string): string {
  const name = stripFolder(fileName);
  const dot = name.lastIndexOf(".");
  return dot === -1 ? name : name.slice(0, dot);
}

/** The original extension without the dot, lowercased: "report.PDF" -> "pdf"; "notes" -> "". */
export function extensionOf(fileName: string): string {
  const name = stripFolder(fileName);
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

function cleanExtension(extension: string): string {
  return String(extension ?? "").trim().replace(/^\./, "").toLowerCase() || "pdf";
}

/** "report.pdf" + "-merged" -> "report-merged.pdf"; keeps the original extension if it had one. */
export function withSuffix(fileName: string, suffix: string): string {
  const base = baseName(fileName) || "file";
  const ext = extensionOf(fileName) || "pdf";
  return `${base}${suffix}.${ext}`;
}

/** "report.pdf", page 3, "png" -> "report-page-3.png" (pages are 1-based). */
export function pageFileName(fileName: string, pageNumber: number, extension: string): string {
  const base = baseName(fileName) || "file";
  return `${base}-page-${pageNumber}.${cleanExtension(extension)}`;
}

/** A name for a zip of several outputs: "report-page-1.png" -> "report-pages.zip". */
export function zipFileName(fileName: string): string {
  const base = baseName(fileName).replace(/-page(s)?(-\d+)?$/, "") || "file";
  return `${base}-pages.zip`;
}

/**
 * Make every name in the list unique, keeping the first of each and numbering the rest:
 * ["a.jpg", "a.jpg", "b.jpg"] -> ["a.jpg", "a-2.jpg", "b.jpg"]. Names are compared ignoring case,
 * because a zip unpacked on Windows or macOS would otherwise overwrite "A.jpg" with "a.jpg".
 */
export function uniqueNames(names: string[]): string[] {
  const taken = new Set(names.map((n) => n.toLowerCase()));
  const used = new Set<string>();
  return names.map((name) => {
    if (!used.has(name.toLowerCase())) {
      used.add(name.toLowerCase());
      return name;
    }
    const dot = name.lastIndexOf(".");
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : "";
    for (let n = 2; ; n++) {
      const candidate = `${stem}-${n}${ext}`;
      // Skip numbers that another file in the list already uses, so nothing is renamed onto it.
      if (!used.has(candidate.toLowerCase()) && !taken.has(candidate.toLowerCase())) {
        used.add(candidate.toLowerCase());
        return candidate;
      }
    }
  });
}
