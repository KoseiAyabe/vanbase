"use client";

import { ChevronDown } from "lucide-react";
import PriceRangeFilter from "./PriceRangeFilter";
import SortFilter from "./SortFilter";

// $0, $10〜$30 ($1刻み), $30〜$100 ($5刻み), $100+
export const JOB_STOPS = [
  0,
  ...Array.from({ length: 21 }, (_, i) => 10 + i),       // 10,11,...,30
  ...Array.from({ length: 14 }, (_, i) => 35 + i * 5),    // 35,40,...,100
  101, // sentinel for $100+
];

export const JOB_DEFAULT_MIN_IDX = JOB_STOPS.indexOf(15);
export const JOB_DEFAULT_MAX_IDX = JOB_STOPS.indexOf(20);

export const formatJobStop = (_value: number, index: number, total: number) => {
  if (index === 0) return "$0";
  if (index === total - 1) return "$100+";
  return `$${_value}`;
};

const FilterChipsJob = () => {
  return (
    <div className="bg-white">
      <div className="mx-auto flex max-w-screen-sm gap-2 px-4 pb-4">
        <PriceRangeFilter
          label="時給"
          stops={JOB_STOPS}
          defaultMinIdx={JOB_DEFAULT_MIN_IDX}
          defaultMaxIdx={JOB_DEFAULT_MAX_IDX}
          formatStop={formatJobStop}
          openEndedMax
          className="flex-1 min-w-0"
        />
        <button
          type="button"
          className="flex flex-1 min-w-0 items-center justify-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-2 text-sm font-medium text-[var(--accent-strong)] shadow-sm ring-1 ring-[var(--accent-strong)]/10 transition hover:bg-[var(--accent-soft)]/80"
        >
          <span className="truncate">エリア</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-[var(--accent-strong)]" />
        </button>
        <SortFilter className="flex-1 min-w-0" />
      </div>
    </div>
  );
};

export default FilterChipsJob;
