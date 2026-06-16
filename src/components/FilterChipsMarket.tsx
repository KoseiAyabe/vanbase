"use client";

import { ChevronDown } from "lucide-react";
import PriceRangeFilter from "./PriceRangeFilter";
import SortFilter from "./SortFilter";

// $0〜$200 ($10刻み), $250〜$500 ($50刻み)
export const MARKET_STOPS = [
  ...Array.from({ length: 21 }, (_, i) => i * 10),        // 0,10,...,200
  ...Array.from({ length: 6 }, (_, i) => 250 + i * 50),   // 250,300,...,500
];

export const MARKET_DEFAULT_MIN_IDX = MARKET_STOPS.indexOf(0);
export const MARKET_DEFAULT_MAX_IDX = MARKET_STOPS.indexOf(20);

const FilterChipsMarket = () => {
  return (
    <div className="bg-white">
      <div className="mx-auto flex max-w-screen-sm gap-2 px-4 pb-4">
        <PriceRangeFilter
          label="価格"
          stops={MARKET_STOPS}
          defaultMinIdx={MARKET_DEFAULT_MIN_IDX}
          defaultMaxIdx={MARKET_DEFAULT_MAX_IDX}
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

export default FilterChipsMarket;
