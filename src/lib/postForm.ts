/**
 * Parts of the post forms that every category shares: contact details, amounts and the
 * photo list. Pure functions; the components in components/*PostForm.tsx hold the state.
 */

import { EMAIL_PATTERN } from "@/config/auth";
import { getPostImageUrl, sortImages } from "@/lib/postImages";
import type { PostImage } from "@/lib/supabase/types";

// Field name -> message shown under the field
export type FormErrors = Record<string, string>;

// ============================================================
// Contact details (stored as contact_email / contact_phone / contact_line_id)
// ============================================================

export type ContactMethod = { checked: boolean; value: string };

export type ContactMethods = {
  email: ContactMethod;
  phone: ContactMethod;
  line: ContactMethod;
};

type ContactColumns = {
  contact_email: string | null;
  contact_phone: string | null;
  contact_line_id: string | null;
};

export const EMPTY_CONTACT: ContactMethods = {
  email: { checked: false, value: "" },
  phone: { checked: false, value: "" },
  line: { checked: false, value: "" },
};

function toMethod(value: string | null | undefined): ContactMethod {
  return { checked: Boolean(value), value: value ?? "" };
}

export function contactFromColumns(
  columns: Partial<ContactColumns> | null | undefined,
): ContactMethods {
  return {
    email: toMethod(columns?.contact_email),
    phone: toMethod(columns?.contact_phone),
    line: toMethod(columns?.contact_line_id),
  };
}

export function toContactColumns(contact: ContactMethods): ContactColumns {
  const valueOf = (method: ContactMethod) =>
    method.checked && method.value.trim() ? method.value.trim() : null;
  return {
    contact_email: valueOf(contact.email),
    contact_phone: valueOf(contact.phone),
    contact_line_id: valueOf(contact.line),
  };
}

// At least one method is required; the database checks the same rule
export function validateContact(contact: ContactMethods): FormErrors {
  const errors: FormErrors = {};
  const email = contact.email.value.trim();
  const phone = contact.phone.value.trim();
  const line = contact.line.value.trim();

  const columns = toContactColumns(contact);
  if (
    !columns.contact_email &&
    !columns.contact_phone &&
    !columns.contact_line_id
  ) {
    errors.contact = "いずれかの連絡先を入力してください。";
  }

  if (contact.email.checked) {
    if (!email) errors.email = "メールアドレスを入力してください。";
    else if (!EMAIL_PATTERN.test(email)) {
      errors.email = "メールアドレスの形式が正しくありません。";
    }
  }
  if (contact.phone.checked) {
    if (!phone) errors.phone = "電話番号を入力してください。";
    else if (phone.replace(/\D/g, "").length < 7) {
      errors.phone = "電話番号の形式が正しくありません。";
    }
  }
  if (contact.line.checked && !line) {
    errors.line = "LINE IDを入力してください。";
  }

  return errors;
}

// ============================================================
// Amounts
// ============================================================

/**
 * A price or wage typed into the form. Null when it is empty, not a number, or below
 * the minimum (zero is allowed only where a free item makes sense).
 */
export function parseAmount(
  value: string,
  { allowZero }: { allowZero: boolean },
): number | null {
  if (!value.trim()) return null;
  const amount = Number(value);
  if (!Number.isFinite(amount)) return null;
  if (amount < 0 || (!allowZero && amount === 0)) return null;
  return amount;
}

// ============================================================
// Photos
// ============================================================

// A photo already stored with the post (edit page)
export type ExistingImageItem = {
  type: "existing";
  id: string;
  url: string;
  path: string;
};

// A photo picked in this session, uploaded when the form is submitted
export type NewImageItem = { type: "new"; id: string; file: File };

export type ImageItem = ExistingImageItem | NewImageItem;

/** The stored photos of a post as form items, in their saved order */
export function imageItemsFromRecord(
  images: PostImage[] | null | undefined,
): ExistingImageItem[] {
  return sortImages(images).map((image) => ({
    type: "existing",
    id: image.id,
    path: image.path,
    url: getPostImageUrl(image.path),
  }));
}

// One row of post_images as the create and update RPCs expect it
export type PostImagePayload = {
  path: string;
  sort_order: number;
  mime: string | null;
  bytes: number | null;
  width: number | null;
  height: number | null;
};

export type UploadedImage = Omit<PostImagePayload, "sort_order">;

/**
 * The full photo list in the order shown in the form. Kept photos keep their path;
 * new photos take their uploads in order.
 */
export function buildImagePayload(
  items: ImageItem[],
  uploads: UploadedImage[],
): PostImagePayload[] {
  let next = 0;
  return items.map((item, sortOrder) => {
    if (item.type === "existing") {
      return {
        path: item.path,
        sort_order: sortOrder,
        mime: null,
        bytes: null,
        width: null,
        height: null,
      };
    }
    const upload = uploads[next++];
    if (!upload) throw new Error("A new photo has no upload");
    return { ...upload, sort_order: sortOrder };
  });
}
