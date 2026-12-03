import { describe, expect, it } from "vitest";
import { pageMetadata, postMetadata, SITE_SHARE_IMAGE } from "@/lib/metadata";

describe("page metadata", () => {
  it("adds the site name to the title and keeps it in the share card", () => {
    const metadata = pageMetadata({ title: "仕事", description: "求人の一覧" });
    expect(metadata.title).toBe("仕事 | VanBase");
    expect(metadata.openGraph).toMatchObject({
      siteName: "VanBase",
      title: "仕事",
      images: [SITE_SHARE_IMAGE],
    });
  });
});

describe("post metadata", () => {
  const post = { title: "デスク", description: "1年使いました。" };

  it("shares the post's first photo", () => {
    const metadata = postMetadata(
      { ...post, galleryImages: ["/demo/market-1.jpg", "/demo/market-2.jpg"] },
      "market",
    );
    expect(metadata.openGraph?.images).toEqual(["/demo/market-1.jpg"]);
  });

  it("shares the site image when the post has no photos", () => {
    const metadata = postMetadata(
      { ...post, galleryImages: ["/images/placeholders/market.svg"] },
      "market",
    );
    expect(metadata.openGraph?.images).toEqual([SITE_SHARE_IMAGE]);
  });

  it("shortens a long description", () => {
    const metadata = postMetadata(
      { ...post, description: "あ".repeat(200), galleryImages: [] },
      "rent",
    );
    expect(metadata.description).toBe(`${"あ".repeat(150)}...`);
  });
});
