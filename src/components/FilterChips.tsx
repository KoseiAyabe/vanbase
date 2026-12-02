"use client";

import { ChevronDown } from "lucide-react";
import PriceRangeFilter from "@/components/PriceRangeFilter";
import SortFilter from "@/components/SortFilter";
import { PRICE_FILTERS } from "@/config/filters";
import type { PostCategory } from "@/config/posts";

// Filter chips above the list on mobile
const FilterChips = ({ category }: { category: PostCategory }) => {
  return (
    <div className="bg-white">
      <div className="mx-auto flex max-w-screen-sm gap-2 px-4 pb-4">
        <PriceRangeFilter
          filter={PRICE_FILTERS[category]}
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

export default FilterChips;
