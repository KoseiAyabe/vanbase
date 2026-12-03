"use client";

import AreaFilter from "@/components/AreaFilter";
import OpenOnlyFilter from "@/components/OpenOnlyFilter";
import PriceRangeFilter from "@/components/PriceRangeFilter";
import SortFilter from "@/components/SortFilter";
import { PRICE_FILTERS } from "@/config/filters";
import type { PostCategory } from "@/config/posts";

// Filter chips above the list on mobile
const FilterChips = ({ category }: { category: PostCategory }) => {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-screen-sm space-y-3 px-4 pb-4">
        <div className="flex gap-2">
          <PriceRangeFilter
            filter={PRICE_FILTERS[category]}
            className="min-w-0 flex-1"
          />
          <AreaFilter className="min-w-0 flex-1" />
          <SortFilter className="min-w-0 flex-1" />
        </div>
        <OpenOnlyFilter />
      </div>
    </div>
  );
};

export default FilterChips;
