import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getImageUrls, getListingImage, toImageUrl } from "@/lib/postImages";

describe("post image URLs", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("turns an uploaded photo's path into its public Storage URL", () => {
    expect(toImageUrl("posts/1/a.jpg")).toBe(
      "https://example.supabase.co/storage/v1/object/public/vanbase-beta/posts/1/a.jpg",
    );
  });

  it("keeps the demo photos that are files in the app", () => {
    expect(toImageUrl("/demo/rent-1.jpg")).toBe("/demo/rent-1.jpg");
  });

  it("lists the photos in their saved order", () => {
    expect(
      getImageUrls(
        [
          { path: "/demo/job-2.jpg", sort_order: 1 },
          { path: "/demo/job-1.jpg", sort_order: 0 },
        ],
        "job",
      ),
    ).toEqual(["/demo/job-1.jpg", "/demo/job-2.jpg"]);
  });

  it("uses the category's placeholder when a post has no photos", () => {
    expect(getListingImage([], "rent")).toBe("/images/placeholders/rent.svg");
    expect(getImageUrls(null, "market")).toEqual([
      "/images/placeholders/market.svg",
    ]);
  });
});
