// Human size and saving text: "1.4 MB", "saved 62%". Pure, no DOM.

/** Format a byte count the way people expect: "27 bytes", "980 KB", "1.4 MB", "2 GB". */
export function formatBytes(bytes: number): string {
  const n = Number.isFinite(bytes) ? Math.max(0, bytes) : 0;
  if (n < 1000) {
    const whole = Math.round(n);
    return `${whole} ${whole === 1 ? "byte" : "bytes"}`;
  }
  const units: Array<[number, string]> = [
    [1_000_000_000_000, "TB"],
    [1_000_000_000, "GB"],
    [1_000_000, "MB"],
    [1_000, "KB"],
  ];
  for (const [size, label] of units) {
    if (n >= size) {
      const value = (n / size).toFixed(1).replace(/\.0$/, "");
      return `${value} ${label}`;
    }
  }
  return `${Math.round(n)} bytes`;
}

/** The saving between two sizes: "saved 62%", "saved less than 1%", or "no saving". */
export function savedText(before: number, after: number): string {
  if (!Number.isFinite(before) || !Number.isFinite(after) || before <= 0 || after >= before) {
    return "no saving";
  }
  const percent = Math.round((1 - after / before) * 100);
  if (percent < 1) return "saved less than 1%";
  return `saved ${percent}%`;
}
