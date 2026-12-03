import { describe, expect, it } from "vitest";
import {
  ensureStringArray,
  formatCalendarDate,
  formatCurrency,
  formatDateTime,
  formatPriceAmount,
  formatWage,
  formatWageAmount,
  getTodayDateString,
  toPostgrestKeywordFilter,
  toPostgrestOrder,
} from "@/lib/formatters";

describe("formatDateTime", () => {
  it("shows the moment in Vancouver time, whatever the server's time zone", () => {
    // Summer dates: Vancouver is UTC-7 then under both the old and the current rules
    // (British Columbia stays on UTC-7 all year from November 2026, so winter results
    // depend on how new the time zone data of Node.js is).
    // 18:30 UTC is 11:30 in Vancouver
    expect(formatDateTime("2026-07-03T18:30:00Z")).toBe("2026/07/03 11:30");
    // 01:00 UTC on Jul 4 is still Jul 3 in Vancouver
    expect(formatDateTime("2026-07-04T01:00:00+00:00")).toBe(
      "2026/07/03 18:00",
    );
  });
});

describe("formatCalendarDate", () => {
  it("keeps the stored day, with or without a time part", () => {
    expect(formatCalendarDate("2026-12-15")).toBe("2026/12/15");
    expect(formatCalendarDate("2026-12-15 00:00:00+00")).toBe("2026/12/15");
    expect(formatCalendarDate("2026-12-15T00:00:00.000Z")).toBe("2026/12/15");
  });

  it("returns text that is not a date unchanged", () => {
    expect(formatCalendarDate("要確認")).toBe("要確認");
  });
});

describe("getTodayDateString", () => {
  it("uses the Vancouver date, not the UTC date", () => {
    // 05:00 UTC on Jul 4 is 22:00 on Jul 3 in Vancouver (summer dates, as above)
    expect(getTodayDateString(new Date("2026-07-04T05:00:00Z"))).toBe(
      "2026-07-03",
    );
    expect(getTodayDateString(new Date("2026-07-04T09:00:00Z"))).toBe(
      "2026-07-04",
    );
  });
});

describe("formatWage", () => {
  it("keeps the cents of an hourly wage", () => {
    expect(formatWage(17.85)).toBe("$17.85");
    expect(formatWage(18.5)).toBe("$18.50");
    expect(formatWage(20)).toBe("$20");
  });

  it("has a version without the sign for cards with a dollar icon", () => {
    expect(formatWageAmount(17.85)).toBe("17.85");
    expect(formatWageAmount(18.5)).toBe("18.50");
    expect(formatWageAmount(20)).toBe("20");
  });
});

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

  it("has a version without the sign for cards with a dollar icon", () => {
    expect(formatPriceAmount(1450)).toBe("1,450");
    expect(formatPriceAmount(60)).toBe("60");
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
