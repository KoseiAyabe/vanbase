import { beforeEach, describe, expect, it, vi } from "vitest";

const { authFetch } = vi.hoisted(() => ({ authFetch: vi.fn() }));
vi.mock("@/lib/auth/authFetch", () => ({ authFetch }));

import { isPostSaved } from "@/lib/savedPosts";

const POST_A = "00000000-0000-4000-8000-00000000000a";
const POST_B = "00000000-0000-4000-8000-00000000000b";
const POST_C = "00000000-0000-4000-8000-00000000000c";

function savedResponse(savedPostIds: string[]) {
  return new Response(JSON.stringify({ savedPostIds }), { status: 200 });
}

describe("isPostSaved", () => {
  beforeEach(() => {
    authFetch.mockReset();
  });

  it("checks the posts asked for together in one request", async () => {
    authFetch.mockResolvedValue(savedResponse([POST_B]));

    const results = await Promise.all([
      isPostSaved(POST_A),
      isPostSaved(POST_B),
      isPostSaved(POST_C),
    ]);

    expect(results).toEqual([false, true, false]);
    expect(authFetch).toHaveBeenCalledTimes(1);
    const [url, init] = authFetch.mock.calls[0];
    expect(url).toBe("/api/saved-posts/check");
    expect(JSON.parse(init.body)).toEqual({
      postIds: [POST_A, POST_B, POST_C],
    });
  });

  it("starts a new request for posts asked for later", async () => {
    authFetch.mockImplementation(async () => savedResponse([]));

    await isPostSaved(POST_A);
    await isPostSaved(POST_B);

    expect(authFetch).toHaveBeenCalledTimes(2);
  });

  it("treats a signed-out user or a failed request as nothing saved", async () => {
    authFetch.mockResolvedValueOnce(null);
    expect(await isPostSaved(POST_A)).toBe(false);

    authFetch.mockRejectedValueOnce(new Error("network"));
    expect(await isPostSaved(POST_A)).toBe(false);
  });
});
