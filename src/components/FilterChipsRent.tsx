"use client";

import { ChevronDown } from "lucide-react";
import PriceRangeFilter from "./PriceRangeFilter";

// $500以下 → $500〜$3000 ($100刻み) → $3000以上
const RENT_STOPS = [
  0,
  ...Array.from({ length: 26 }, (_, i) => 500 + i * 100), // 500,600,...,3000
  3100, // sentinel for $3,000+
];

const DEFAULT_MIN_IDX = RENT_STOPS.indexOf(800);  // $800
const DEFAULT_MAX_IDX = RENT_STOPS.indexOf(1000);  // $1,000

const formatRentStop = (_value: number, index: number, total: number) => {
  if (index === 0) return "$0";
  if (index === total - 1) return "$3,000+";
  return `$${_value.toLocaleString()}`;
};

const FilterChipsRent = () => {
  const otherChips = ["エリア", "並び替え"];

  return (
    <div className="bg-white">
      <div className="mx-auto flex max-w-screen-sm flex-wrap gap-3 px-4 pb-4">
        <PriceRangeFilter
          label="家賃"
          stops={RENT_STOPS}
          defaultMinIdx={DEFAULT_MIN_IDX}
          defaultMaxIdx={DEFAULT_MAX_IDX}
          formatStop={formatRentStop}
          openEndedMin
          openEndedMax
        />
        {otherChips.map((chip) => (
          <button
            key={chip}
            type="button"
            className="flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-4 py-2 text-sm font-medium text-[var(--accent-strong)] shadow-sm ring-1 ring-[var(--accent-strong)]/10 transition hover:bg-[var(--accent-soft)]/80"
          >
            {chip}
            <ChevronDown className="h-5 w-5 text-sm text-[var(--accent-strong)]" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default FilterChipsRent;
