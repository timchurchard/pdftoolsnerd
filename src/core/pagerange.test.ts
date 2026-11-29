import { describe, expect, it } from "vitest";
import { parsePageRange } from "./pagerange";

const pages = (text: string, pageCount: number): number[] => {
  const r = parsePageRange(text, pageCount);
  if (!r.ok) throw new Error(r.error);
  return r.pages;
};

describe("parsePageRange", () => {
  it("parses lists, ranges and an open end", () => {
    expect(pages("1-3, 5, 8-", 10)).toEqual([0, 1, 2, 4, 7, 8, 9]);
    expect(pages("1", 10)).toEqual([0]);
    expect(pages("10", 10)).toEqual([9]);
  });

  it("parses a range with no start as from the first page", () => {
    expect(pages("-3", 10)).toEqual([0, 1, 2]);
  });

  it("understands odd, even and last", () => {
    expect(pages("odd", 5)).toEqual([0, 2, 4]);
    expect(pages("even", 5)).toEqual([1, 3]);
    expect(pages("last", 5)).toEqual([4]);
    expect(pages("ODD, Last", 4)).toEqual([0, 2, 3]);
  });

  it("keeps the order given and drops duplicates", () => {
    expect(pages("3, 1", 5)).toEqual([2, 0]);
    expect(pages("1-3, 2", 5)).toEqual([0, 1, 2]);
    expect(pages("4, 4", 5)).toEqual([3]);
  });

  it("rejects pages that aren't there", () => {
    const r = parsePageRange("11", 10);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("only 10 pages");
    const zero = parsePageRange("0", 10);
    expect(zero.ok).toBe(false);
    if (!zero.ok) expect(zero.error).toContain("no page 0");
  });

  it("says the page count in the singular", () => {
    const r = parsePageRange("2", 1);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("only 1 page");
  });

  it("rejects backwards ranges in plain words", () => {
    const r = parsePageRange("5-2", 10);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("backwards");
  });

  it("rejects anything it doesn't understand", () => {
    const r = parsePageRange("banana", 10);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("banana");
    const comma = parsePageRange("1,,2", 10);
    expect(comma.ok).toBe(false);
    if (!comma.ok) expect(comma.error).toContain("comma");
  });

  it("wants something in the box", () => {
    expect(parsePageRange("", 10).ok).toBe(false);
    expect(parsePageRange("   ", 10).ok).toBe(false);
    expect(parsePageRange("1-3", 0).ok).toBe(false);
  });
});
