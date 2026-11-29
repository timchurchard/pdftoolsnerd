import { describe, expect, it } from "vitest";
import { formatBytes, savedText } from "./format";

describe("formatBytes", () => {
  it("counts small sizes in bytes", () => {
    expect(formatBytes(0)).toBe("0 bytes");
    expect(formatBytes(1)).toBe("1 byte");
    expect(formatBytes(27)).toBe("27 bytes");
    expect(formatBytes(999)).toBe("999 bytes");
  });

  it("uses the units people expect", () => {
    expect(formatBytes(1_000)).toBe("1 KB");
    expect(formatBytes(980_000)).toBe("980 KB");
    expect(formatBytes(1_400_000)).toBe("1.4 MB");
    expect(formatBytes(2_500_000_000)).toBe("2.5 GB");
    expect(formatBytes(1_500_000_000_000)).toBe("1.5 TB");
  });

  it("drops a trailing .0 and clamps nonsense", () => {
    expect(formatBytes(1_000_000)).toBe("1 MB");
    expect(formatBytes(-5)).toBe("0 bytes");
    expect(formatBytes(Number.NaN)).toBe("0 bytes");
  });
});

describe("savedText", () => {
  it("reports the saving as a percentage", () => {
    expect(savedText(1_000_000, 380_000)).toBe("saved 62%");
    expect(savedText(100, 50)).toBe("saved 50%");
    expect(savedText(100, 0.5)).toBe("saved 100%");
  });

  it("is honest when there is no saving", () => {
    expect(savedText(100, 100)).toBe("no saving");
    expect(savedText(100, 120)).toBe("no saving");
    expect(savedText(0, 0)).toBe("no saving");
  });

  it("has words for a tiny saving", () => {
    expect(savedText(100, 99.9)).toBe("saved less than 1%");
  });
});
