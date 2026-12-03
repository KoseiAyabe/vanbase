import { describe, expect, it } from "vitest";
import { getGuardRedirect, getSafeRedirectPath } from "@/lib/auth/redirect";

describe("getSafeRedirectPath", () => {
  it.each([
    ["/job", "/job"],
    ["/rent/abc?x=1#top", "/rent/abc?x=1#top"],
    // Tabs and encoded slashes stay paths on this site
    ["/\texample.com", "/example.com"],
    ["/%2F%2Fexample.com", "/%2F%2Fexample.com"],
  ])("keeps the same-site path %j", (value, expected) => {
    expect(getSafeRedirectPath(value)).toBe(expected);
  });

  it.each([
    null,
    undefined,
    "",
    "//example.com",
    "/\\example.com",
    "https://example.com",
    "javascript:alert(1)",
  ])("falls back to My Page for %j", (value) => {
    expect(getSafeRedirectPath(value)).toBe("/mypage");
  });
});

describe("getGuardRedirect", () => {
  const signedInWithUsername = {
    isLoading: false,
    signedIn: true,
    hasUsername: true,
    requireProfile: true,
  };

  it("waits while the session is loading", () => {
    expect(
      getGuardRedirect(
        { ...signedInWithUsername, isLoading: true, signedIn: false },
        "/mypage",
      ),
    ).toBeNull();
  });

  it("sends signed-out users to the login page and back", () => {
    expect(
      getGuardRedirect(
        { ...signedInWithUsername, signedIn: false },
        "/mypage/myposts?tab=draft",
      ),
    ).toBe(
      "/login?next=%2Fmypage%2Fmyposts%3Ftab%3Ddraft&notice=login_required",
    );
  });

  it("sends users without a username to the profile setup when required", () => {
    expect(
      getGuardRedirect(
        { ...signedInWithUsername, hasUsername: false },
        "/rent/new",
      ),
    ).toBe("/mypage/profile?next=%2Frent%2Fnew");
  });

  it("lets users without a username stay when the page does not need one", () => {
    expect(
      getGuardRedirect(
        { ...signedInWithUsername, hasUsername: false, requireProfile: false },
        "/mypage",
      ),
    ).toBeNull();
  });

  it("lets signed-in users with a username stay", () => {
    expect(getGuardRedirect(signedInWithUsername, "/rent/new")).toBeNull();
  });
});
