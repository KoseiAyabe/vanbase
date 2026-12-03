import type { PostCategory } from "@/config/posts";

export const SORT_OPTIONS = [
  { value: "newest", label: "新しい順" },
  { value: "oldest", label: "古い順" },
  { value: "price_asc", label: "金額の安い順" },
  { value: "price_desc", label: "金額の高い順" },
] as const;

export const DEFAULT_SORT = "newest";

export type PriceFilterConfig = {
  label: string;
  // Positions of the slider thumbs; with an open end, the last stop means "and above"
  stops: number[];
  // Thumb positions shown before the user sets a range
  defaultMin: number;
  defaultMax: number;
  // An open end leaves that side out of the URL when the thumb sits at the edge
  openEndedMin?: boolean;
  openEndedMax?: boolean;
  formatStop?: (value: number, index: number, total: number) => string;
};

// Stops are generated as start, start + step, ... up to end
function range(start: number, end: number, step: number): number[] {
  return Array.from(
    { length: Math.floor((end - start) / step) + 1 },
    (_, i) => start + i * step,
  );
}

export const PRICE_FILTERS: Record<PostCategory, PriceFilterConfig> = {
  // Monthly rent: $0, $500 to $3,000 in $100 steps, then $3,000+
  rent: {
    label: "家賃",
    stops: [0, ...range(500, 3000, 100), 3100],
    defaultMin: 800,
    defaultMax: 1000,
    openEndedMin: true,
    openEndedMax: true,
    formatStop: (value, index, total) => {
      if (index === 0) return "$0";
      if (index === total - 1) return "$3,000+";
      return `$${value.toLocaleString()}`;
    },
  },
  // Hourly wage: $0, $10 to $30 in $1 steps, $35 to $100 in $5 steps, then $100+
  job: {
    label: "時給",
    stops: [0, ...range(10, 30, 1), ...range(35, 100, 5), 101],
    defaultMin: 15,
    defaultMax: 20,
    openEndedMax: true,
    formatStop: (value, index, total) => {
      if (index === 0) return "$0";
      if (index === total - 1) return "$100+";
      return `$${value}`;
    },
  },
  // Item price: $0 to $200 in $10 steps, then $250 to $500 in $50 steps
  market: {
    label: "価格",
    stops: [...range(0, 200, 10), ...range(250, 500, 50)],
    defaultMin: 0,
    defaultMax: 20,
  },
};
