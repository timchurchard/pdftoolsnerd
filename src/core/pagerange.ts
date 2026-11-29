// Page-range parsing: "1-3, 5, 8-", "odd", "even", "last". Pure, no DOM.
// Input is 1-based (how people talk about pages), output is zero-based page indexes.

export type PageRangeResult =
  | { ok: true; pages: number[] }
  | { ok: false; error: string };

/** Parse a page range for a document with `pageCount` pages into zero-based page indexes, in the order given. */
export function parsePageRange(text: string, pageCount: number): PageRangeResult {
  if (!Number.isInteger(pageCount) || pageCount <= 0) {
    return { ok: false, error: "The document has no pages" };
  }
  const trimmed = String(text ?? "").trim();
  if (!trimmed) {
    return { ok: false, error: "Enter which pages, for example 1-3, 5" };
  }

  const pages: number[] = [];
  const seen = new Set<number>();

  const add = (oneBased: number): PageRangeResult | undefined => {
    if (oneBased < 1 || oneBased > pageCount) {
      return { ok: false, error: `There are only ${pageCount} ${pageCount === 1 ? "page" : "pages"}, so there's no page ${oneBased}` };
    }
    const idx = oneBased - 1;
    if (!seen.has(idx)) {
      seen.add(idx);
      pages.push(idx);
    }
    return undefined;
  };

  for (const raw of trimmed.split(",")) {
    const token = raw.trim().toLowerCase();
    if (!token) {
      return { ok: false, error: "There's an empty item in the list — remove the extra comma" };
    }

    if (token === "odd" || token === "even") {
      for (let p = token === "odd" ? 1 : 2; p <= pageCount; p += 2) {
        add(p); // always in range, no error possible
      }
      continue;
    }
    if (token === "last") {
      const err = add(pageCount);
      if (err) return err;
      continue;
    }

    // Ranges: "1-3", "8-" (to the end), "-3" (from the start).
    const range = /^(\d+)?\s*-\s*(\d+)?$/.exec(token);
    if (range) {
      const from = range[1] ? Number(range[1]) : 1;
      const to = range[2] !== undefined ? (range[2] ? Number(range[2]) : pageCount) : pageCount;
      if (from > to) {
        return { ok: false, error: `${from}-${to} is backwards — write the smaller page first` };
      }
      for (let p = from; p <= to; p++) {
        const err = add(p);
        if (err) return err;
      }
      continue;
    }

    if (!/^\d+$/.test(token)) {
      return { ok: false, error: `"${raw.trim()}" isn't a page number, range, odd, even or last` };
    }
    const err = add(Number(token));
    if (err) return err;
  }

  if (pages.length === 0) {
    return { ok: false, error: "Enter which pages, for example 1-3, 5" };
  }
  return { ok: true, pages };
}
