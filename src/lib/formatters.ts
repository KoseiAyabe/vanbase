/**
 * 共通のフォーマッター関数群
 */

export const datetimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
});

export const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
});

export function formatDateTime(value: string): string {
  return datetimeFormatter.format(new Date(value));
}

export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}

export function ensureStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((entry): entry is string => typeof entry === "string");
}

export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(value);

/** Convert sort param to PostgREST order value */
export function toPostgrestOrder(sort?: string): string {
  switch (sort) {
    case "oldest":
      return "created_at.asc";
    case "price_asc":
      return "money.asc";
    case "price_desc":
      return "money.desc";
    default:
      return "created_at.desc";
  }
}
