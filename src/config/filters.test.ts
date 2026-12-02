import { describe, expect, it } from "vitest";
import { PRICE_FILTERS } from "@/config/filters";
import { POST_CATEGORIES } from "@/config/posts";

describe("PRICE_FILTERS", () => {
  it("keeps the rent stops: $0, $500 to $3,000 by $100, then $3,000+", () => {
    const { stops, formatStop } = PRICE_FILTERS.rent;
    expect(stops).toHaveLength(28);
    expect(stops.slice(0, 3)).toEqual([0, 500, 600]);
    expect(stops.slice(-2)).toEqual([3000, 3100]);
    expect(formatStop?.(1200, 8, stops.length)).toBe("$1,200");
    expect(formatStop?.(3100, 27, stops.length)).toBe("$3,000+");
  });

  it("keeps the job stops: $0, $10 to $30 by $1, $35 to $100 by $5, then $100+", () => {
    const { stops, formatStop } = PRICE_FILTERS.job;
    expect(stops).toHaveLength(37);
    expect(stops.slice(0, 3)).toEqual([0, 10, 11]);
    expect(stops.slice(20, 24)).toEqual([29, 30, 35, 40]);
    expect(stops.slice(-2)).toEqual([100, 101]);
    expect(formatStop?.(101, 36, stops.length)).toBe("$100+");
  });

  it("keeps the market stops: $0 to $200 by $10, then $250 to $500 by $50", () => {
    const { stops } = PRICE_FILTERS.market;
    expect(stops).toHaveLength(27);
    expect(stops.slice(19, 23)).toEqual([190, 200, 250, 300]);
    expect(stops.at(-1)).toBe(500);
  });

  it.each(POST_CATEGORIES)(
    "starts %s with default thumbs that exist on the slider",
    (category) => {
      const { stops, defaultMin, defaultMax } = PRICE_FILTERS[category];
      expect(stops).toContain(defaultMin);
      expect(stops).toContain(defaultMax);
      expect(defaultMin).toBeLessThan(defaultMax);
    },
  );
});
