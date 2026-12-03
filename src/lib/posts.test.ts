import { describe, expect, it, vi } from "vitest";

// The Supabase client needs env variables at import time; these tests never call it
vi.mock("@/lib/supabase/client", () => ({
  supabase: {},
  supabaseFetch: vi.fn(),
}));

import { buildListingQuery, parseListingSearchParams } from "@/lib/posts";

describe("parseListingSearchParams", () => {
  it("reads the filters of a list page", () => {
    expect(
      parseListingSearchParams({
        minPrice: "800",
        maxPrice: "1000",
        q: "キツラノ",
        sort: "price_asc",
        openOnly: "true",
        areas: "kitsilano,downtown",
      }),
    ).toEqual({
      minPrice: 800,
      maxPrice: 1000,
      keyword: "キツラノ",
      sort: "price_asc",
      openOnly: true,
      // Kept in the usual area order
      areas: ["downtown", "kitsilano"],
    });
  });

  it("ignores missing, repeated and invalid values", () => {
    expect(
      parseListingSearchParams({
        minPrice: "abc",
        maxPrice: "-5",
        q: ["a", "b"],
        openOnly: "1",
        areas: "tokyo,';drop",
      }),
    ).toEqual({
      minPrice: undefined,
      maxPrice: undefined,
      keyword: undefined,
      sort: undefined,
      openOnly: false,
      areas: undefined,
    });
  });
});

describe("buildListingQuery", () => {
  const now = new Date("2026-12-03T18:00:00Z");

  it("asks for one category's public posts, newest first", () => {
    expect(buildListingQuery("rent", {}, undefined, now)).toEqual({
      select:
        "id,slug,title,status,area,money,description,created_at,post_images(path,sort_order)",
      category: "eq.rent",
      is_hidden: "eq.false",
      status: "in.(open,closed)",
      expires_at: "gte.2026-12-03T18:00:00.000Z",
      order: "created_at.desc",
    });
  });

  it("adds the category's own columns", () => {
    expect(
      buildListingQuery("job", {}, "subtitle,work_hours", now).select,
    ).toBe(
      "id,slug,title,status,area,money,description,created_at,post_images(path,sort_order),subtitle,work_hours",
    );
  });

  it("applies the filters, sort and page", () => {
    const query = buildListingQuery(
      "market",
      {
        minPrice: 0,
        maxPrice: 50,
        keyword: "desk",
        sort: "price_asc",
        limit: 20,
        offset: 40,
        openOnly: true,
        areas: ["burnaby", "richmond"],
      },
      undefined,
      now,
    );

    expect(query).toMatchObject({
      status: "eq.open",
      money: ["gte.0", "lte.50"],
      or: '(title.ilike."*desk*",description.ilike."*desk*")',
      order: "money.asc",
      limit: "20",
      offset: "40",
      area: "in.(burnaby,richmond)",
    });
  });
});
