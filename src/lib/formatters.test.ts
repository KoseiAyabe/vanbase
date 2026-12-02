import { describe, expect, it } from "vitest";
import {
  ensureStringArray,
  formatCurrency,
  toPostgrestKeywordFilter,
  toPostgrestOrder,
} from "@/lib/formatters";

describe("ensureStringArray", () => {
  it("keeps only the strings of an array", () => {
    expect(ensureStringArray(["a", 1, null, "b"])).toEqual(["a", "b"]);
  });

  it("returns an empty array for anything else", () => {
    expect(ensureStringArray(null)).toEqual([]);
    expect(ensureStringArray("a")).toEqual([]);
    expect(ensureStringArray({ 0: "a" })).toEqual([]);
  });
});

describe("formatCurrency", () => {
  it("formats Canadian dollars without decimals", () => {
    expect(formatCurrency(1450)).toBe("$1,450");
    expect(formatCurrency(0)).toBe("$0");
  });

  it("rounds amounts with cents", () => {
    expect(formatCurrency(18.5)).toBe("$19");
  });
});

describe("toPostgrestOrder", () => {
  it.each([
    ["oldest", "created_at.asc"],
    ["price_asc", "money.asc"],
    ["price_desc", "money.desc"],
    ["newest", "created_at.desc"],
    [undefined, "created_at.desc"],
    ["unknown", "created_at.desc"],
  ])("maps %s to %s", (sort, order) => {
    expect(toPostgrestOrder(sort)).toBe(order);
  });
});

describe("toPostgrestKeywordFilter", () => {
  it("matches the keyword in the title or the description", () => {
    expect(toPostgrestKeywordFilter("desk")).toBe(
      '(title.ilike."*desk*",description.ilike."*desk*")',
    );
  });

  it("keeps PostgREST separators inside the quoted value", () => {
    expect(toPostgrestKeywordFilter("a,b(c).d")).toBe(
      '(title.ilike."*a,b(c).d*",description.ilike."*a,b(c).d*")',
    );
  });

  it("escapes LIKE wildcards so they match literally", () => {
    // % becomes \% for LIKE, then the backslash is escaped for the quoted value
    expect(toPostgrestKeywordFilter("100%")).toBe(
      String.raw`(title.ilike."*100\\%*",description.ilike."*100\\%*")`,
    );
    expect(toPostgrestKeywordFilter("a_b")).toBe(
      String.raw`(title.ilike."*a\\_b*",description.ilike."*a\\_b*")`,
    );
  });

  it("escapes double quotes and backslashes", () => {
    expect(toPostgrestKeywordFilter('say "hi"')).toBe(
      String.raw`(title.ilike."*say \"hi\"*",description.ilike."*say \"hi\"*")`,
    );
    expect(toPostgrestKeywordFilter(String.raw`a\b`)).toBe(
      String.raw`(title.ilike."*a\\\\b*",description.ilike."*a\\\\b*")`,
    );
  });
});
