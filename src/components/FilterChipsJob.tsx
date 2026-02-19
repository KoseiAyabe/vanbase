"use client";

import { ChevronDown } from "lucide-react";
import PriceRangeFilter from "./PriceRangeFilter";

// $0, $10〜$30 ($1刻み), $30〜$100 ($5刻み), $100+
const JOB_STOPS = [
  0,
  ...Array.from({ length: 21 }, (_, i) => 10 + i),       // 10,11,...,30
  ...Array.from({ length: 14 }, (_, i) => 35 + i * 5),    // 35,40,...,100
  101, // sentinel for $100+
];

const DEFAULT_MIN_IDX = JOB_STOPS.indexOf(15);
const DEFAULT_MAX_IDX = JOB_STOPS.indexOf(20);

const formatJobStop = (_value: number, index: number, total: number) => {
  if (index === 0) return "$0";
  if (index === total - 1) return "$100+";
  return `$${_value}`;
};

const FilterChipsJob = () => {
  const otherChips = ["エリア", "並び替え"];

  return (
    <div className="bg-white">
      <div className="mx-auto flex max-w-screen-sm flex-wrap gap-3 px-4 pb-4">
        <PriceRangeFilter
          label="時給"
          stops={JOB_STOPS}
          defaultMinIdx={DEFAULT_MIN_IDX}
          defaultMaxIdx={DEFAULT_MAX_IDX}
          formatStop={formatJobStop}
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

export default FilterChipsJob;
