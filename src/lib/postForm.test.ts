import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildImagePayload,
  contactFromColumns,
  EMPTY_CONTACT,
  imageItemsFromRecord,
  parseAmount,
  toContactColumns,
  validateContact,
  type ImageItem,
} from "@/lib/postForm";
import type { PostImage } from "@/lib/supabase/types";

describe("contact details", () => {
  it("round-trips the stored columns", () => {
    const columns = {
      contact_email: "demo@example.com",
      contact_phone: null,
      contact_line_id: "vanbase_demo",
    };
    expect(toContactColumns(contactFromColumns(columns))).toEqual(columns);
  });

  it("does not send a method that is unchecked or blank", () => {
    expect(
      toContactColumns({
        email: { checked: false, value: "kept@example.com" },
        phone: { checked: true, value: "   " },
        line: { checked: true, value: " line_id " },
      }),
    ).toEqual({
      contact_email: null,
      contact_phone: null,
      contact_line_id: "line_id",
    });
  });

  it("requires at least one method", () => {
    expect(validateContact(EMPTY_CONTACT)).toEqual({
      contact: "いずれかの連絡先を入力してください。",
    });
  });

  it("checks the email and phone formats", () => {
    const errors = validateContact({
      email: { checked: true, value: "not-an-email" },
      phone: { checked: true, value: "123" },
      line: { checked: true, value: "" },
    });
    expect(errors).toEqual({
      email: "メールアドレスの形式が正しくありません。",
      phone: "電話番号の形式が正しくありません。",
      line: "LINE IDを入力してください。",
    });
  });

  it("accepts one valid method", () => {
    expect(
      validateContact({
        ...EMPTY_CONTACT,
        phone: { checked: true, value: "604-555-0101" },
      }),
    ).toEqual({});
  });
});

describe("parseAmount", () => {
  it.each([
    ["1450", 1450],
    ["17.85", 17.85],
    [" 20 ", 20],
  ])("reads %j", (value, amount) => {
    expect(parseAmount(value, { allowZero: false })).toBe(amount);
  });

  it.each(["", "abc", "-1", "Infinity"])("rejects %j", (value) => {
    expect(parseAmount(value, { allowZero: true })).toBeNull();
  });

  it("accepts zero only where allowed", () => {
    expect(parseAmount("0", { allowZero: true })).toBe(0);
    expect(parseAmount("0", { allowZero: false })).toBeNull();
  });
});

describe("photos", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("lists the stored photos in their saved order", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    const images = [
      { id: "b", path: "posts/1/b.jpg", sort_order: 1 },
      { id: "a", path: "posts/1/a.jpg", sort_order: 0 },
    ] as PostImage[];

    expect(imageItemsFromRecord(images)).toEqual([
      {
        type: "existing",
        id: "a",
        path: "posts/1/a.jpg",
        url: "https://example.supabase.co/storage/v1/object/public/vanbase-beta/posts/1/a.jpg",
      },
      {
        type: "existing",
        id: "b",
        path: "posts/1/b.jpg",
        url: "https://example.supabase.co/storage/v1/object/public/vanbase-beta/posts/1/b.jpg",
      },
    ]);
  });

  it("keeps the form's order and gives new photos their uploads", () => {
    const file = new File([""], "new.jpg");
    const items: ImageItem[] = [
      { type: "new", id: "n1", file },
      { type: "existing", id: "e1", url: "", path: "posts/1/kept.jpg" },
      { type: "new", id: "n2", file },
    ];
    const upload = (path: string) => ({
      path,
      mime: "image/jpeg",
      bytes: 100,
      width: 800,
      height: 600,
    });

    expect(
      buildImagePayload(items, [
        upload("posts/1/n1.jpg"),
        upload("posts/1/n2.jpg"),
      ]),
    ).toEqual([
      { ...upload("posts/1/n1.jpg"), sort_order: 0 },
      {
        path: "posts/1/kept.jpg",
        sort_order: 1,
        mime: null,
        bytes: null,
        width: null,
        height: null,
      },
      { ...upload("posts/1/n2.jpg"), sort_order: 2 },
    ]);
  });
});
