import { describe, expect, it } from "vitest";
import {
  afterSaveHref,
  getMyPostStatusBadge,
  getStatusBadge,
  ownPostHref,
} from "@/lib/postStatus";

describe("status badges", () => {
  it("names a closed post after its category", () => {
    expect(getStatusBadge("closed", "rent").label).toBe("成約済み");
    expect(getStatusBadge("closed", "job").label).toBe("募集終了");
    expect(getStatusBadge("closed", "market").label).toBe("SOLD");
  });

  it("uses the same labels for the other statuses in every category", () => {
    expect(getStatusBadge("open", "market").label).toBe("募集中");
    expect(getStatusBadge("draft", "rent").label).toBe("下書き");
    expect(getStatusBadge("deleted", "job").label).toBe("削除済み");
  });

  it("shows an open post as 公開中 on My Posts", () => {
    expect(getMyPostStatusBadge("open", "rent").label).toBe("公開中");
    expect(getMyPostStatusBadge("closed", "market").label).toBe("SOLD");
  });
});

describe("where the owner finds a post", () => {
  it("opens the detail page of a public post", () => {
    expect(ownPostHref("job", { slug: "job-1", status: "closed" })).toBe(
      "/job/job-1",
    );
  });

  it("opens the My Posts tab of a post without a public page", () => {
    expect(ownPostHref("rent", { slug: "rent-1", status: "draft" })).toBe(
      "/mypage/myposts?tab=draft",
    );
  });

  it("goes to the new post after creating it", () => {
    expect(afterSaveHref("market", "market-1", null)).toBe(
      "/market/market-1?saved=created",
    );
  });

  it("goes to the draft tab after editing a draft", () => {
    expect(afterSaveHref("rent", "rent-1", { status: "draft" })).toBe(
      "/mypage/myposts?tab=draft&saved=updated",
    );
  });
});
