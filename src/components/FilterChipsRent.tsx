"use client";

import { ChevronDown } from "lucide-react";
import PriceRangeFilter from "./PriceRangeFilter";
import SortFilter from "./SortFilter";

// $500以下 → $500〜$3000 ($100刻み) → $3000以上
export const RENT_STOPS = [
  0,
  ...Array.from({ length: 26 }, (_, i) => 500 + i * 100), // 500,600,...,3000
  3100, // sentinel for $3,000+
];

export const RENT_DEFAULT_MIN_IDX = RENT_STOPS.indexOf(800); // $800
export const RENT_DEFAULT_MAX_IDX = RENT_STOPS.indexOf(1000); // $1,000

export const formatRentStop = (
  _value: number,
  index: number,
  total: number,
) => {
  if (index === 0) return "$0";
  if (index === total - 1) return "$3,000+";
  return `$${_value.toLocaleString()}`;
};

const FilterChipsRent = () => {
  return (
    <div className="bg-white">
      <div className="mx-auto flex max-w-screen-sm gap-2 px-4 pb-4">
        <PriceRangeFilter
          label="家賃"
          stops={RENT_STOPS}
          defaultMinIdx={RENT_DEFAULT_MIN_IDX}
          defaultMaxIdx={RENT_DEFAULT_MAX_IDX}
          formatStop={formatRentStop}
          openEndedMin
          openEndedMax
          className="min-w-0 flex-1"
        />
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center justify-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-2 text-sm font-medium text-[var(--accent-strong)] shadow-sm ring-1 ring-[var(--accent-strong)]/10 transition hover:bg-[var(--accent-soft)]/80"
        >
          <span className="truncate">エリア</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-[var(--accent-strong)]" />
        </button>
        <SortFilter className="min-w-0 flex-1" />
      </div>
    </div>
  );
};

export default FilterChipsRent;
