"use client";

import { ChevronDown } from "lucide-react";
import PriceRangeFilter from "./PriceRangeFilter";

// $0〜$200 ($10刻み), $250〜$500 ($50刻み)
const MARKET_STOPS = [
  ...Array.from({ length: 21 }, (_, i) => i * 10),        // 0,10,...,200
  ...Array.from({ length: 6 }, (_, i) => 250 + i * 50),   // 250,300,...,500
];

const DEFAULT_MIN_IDX = MARKET_STOPS.indexOf(0);
const DEFAULT_MAX_IDX = MARKET_STOPS.indexOf(20);

const FilterChipsMarket = () => {
  const otherChips = ["エリア", "並び替え"];

  return (
    <div className="bg-white">
      <div className="mx-auto flex max-w-screen-sm flex-wrap gap-3 px-4 pb-4">
        <PriceRangeFilter
          label="価格"
          stops={MARKET_STOPS}
          defaultMinIdx={DEFAULT_MIN_IDX}
          defaultMaxIdx={DEFAULT_MAX_IDX}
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

export default FilterChipsMarket;
