"use client";

import AreaFilter from "@/components/AreaFilter";
import OpenOnlyFilter from "@/components/OpenOnlyFilter";
import PriceRangeFilter from "@/components/PriceRangeFilter";
import SortFilter from "@/components/SortFilter";
import { PRICE_FILTERS } from "@/config/filters";
import type { PostCategory } from "@/config/posts";

// Filter sidebar next to the list on desktop
const FilterSidebar = ({ category }: { category: PostCategory }) => {
  const priceFilter = PRICE_FILTERS[category];

  return (
    <div className="space-y-6 px-4 py-4">
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">掲載状態</h3>
        <OpenOnlyFilter />
      </section>
      <div className="border-t border-gray-100" />
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">
          {priceFilter.label}
        </h3>
        <PriceRangeFilter filter={priceFilter} variant="inline" />
      </section>
      <div className="border-t border-gray-100" />
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">エリア</h3>
        <AreaFilter variant="inline" />
      </section>
      <div className="border-t border-gray-100" />
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">並び替え</h3>
        <SortFilter variant="radio" />
      </section>
    </div>
  );
};

export default FilterSidebar;
