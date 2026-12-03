import { describe, expect, it } from "vitest";
import { getMyPostStatusBadge, getStatusBadge } from "@/lib/postStatus";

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
