/**
 * Shared formatting for dates, prices and PostgREST query values.
 */

import { TIME_ZONE } from "@/config/site";

// A moment in time (created_at and similar), shown in Vancouver time: 2026/12/03 10:30
const dateTimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: TIME_ZONE,
});

// A calendar date without a time of day (move-in date, start date): 2026/12/15.
// Formatted in UTC so the day never shifts with the time zone.
const calendarDateFormatter = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeZone: "UTC",
});

// en-CA formats dates as YYYY-MM-DD, the value format of <input type="date">
const dateInputFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TIME_ZONE,
});

const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}/;

export function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value));
}

/**
 * Format a stored calendar date ("2026-12-15" or "2026-12-15 00:00:00+00").
 * Anything that does not start with a date is returned unchanged.
 */
export function formatCalendarDate(value: string): string {
  const match = value.match(CALENDAR_DATE);
  if (!match) return value;
  return calendarDateFormatter.format(new Date(`${match[0]}T00:00:00Z`));
}

/** Today's date in Vancouver as YYYY-MM-DD, for the min value of date inputs */
export function getTodayDateString(now: Date = new Date()): string {
  return dateInputFormatter.format(now);
}

export function ensureStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((entry): entry is string => typeof entry === "string");
}

// Rent and market prices are shown in whole dollars: $1,450
export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(value);

/** Rent or item price without the sign, for cards that show a dollar icon: 1,450 */
export function formatPriceAmount(value: number): string {
  return new Intl.NumberFormat("en-CA", { maximumFractionDigits: 0 }).format(
    value,
  );
}

// Hourly wages keep their cents (17.85, 18.50); whole amounts have none (20)
function wageFractionDigits(value: number): number {
  return Number.isInteger(value) ? 0 : 2;
}

/** Hourly wage with the currency sign: $17.85, $18.50, $20 */
export function formatWage(value: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: wageFractionDigits(value),
  }).format(value);
}

/** Hourly wage without the sign, for cards that show a dollar icon: 17.85, 18.50, 20 */
export function formatWageAmount(value: number): string {
  return new Intl.NumberFormat("en-CA", {
    minimumFractionDigits: wageFractionDigits(value),
    maximumFractionDigits: 2,
  }).format(value);
}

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

/**
 * Build a PostgREST `or` filter that matches the keyword in title or description (case-insensitive).
 * LIKE wildcards (\ % _) are escaped, and the value is quoted so characters such as , ( ) . " stay literal.
 */
export function toPostgrestKeywordFilter(keyword: string): string {
  const likeEscaped = keyword.replace(/[\\%_]/g, "\\$&");
  const quoted = likeEscaped.replace(/[\\"]/g, "\\$&");
  return `(title.ilike."*${quoted}*",description.ilike."*${quoted}*")`;
}
