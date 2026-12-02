import { describe, expect, it } from "vitest";
import { normalizeUsername } from "@/lib/auth/username";

describe("normalizeUsername", () => {
  it("trims surrounding spaces", () => {
    expect(normalizeUsername("  maple_taro  ")).toEqual({
      value: "maple_taro",
    });
  });

  it("accepts Japanese names", () => {
    expect(normalizeUsername("たろう")).toEqual({ value: "たろう" });
  });

  it("accepts 2 to 20 characters", () => {
    expect(normalizeUsername("ab").error).toBeUndefined();
    expect(normalizeUsername("a".repeat(20)).error).toBeUndefined();
  });

  it("requires a value", () => {
    expect(normalizeUsername("   ").error).toBe("ユーザ名を入力してください。");
  });

  it("rejects names that are too short or too long", () => {
    const message = "ユーザ名は2〜20文字で入力してください。";
    expect(normalizeUsername("a").error).toBe(message);
    expect(normalizeUsername("a".repeat(21)).error).toBe(message);
  });

  it("rejects spaces inside the name", () => {
    expect(normalizeUsername("maple taro").error).toBe(
      "空白を含めないでください。",
    );
  });
});
