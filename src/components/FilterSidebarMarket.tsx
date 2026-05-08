"use client";

import PriceRangeFilter from "./PriceRangeFilter";
import SortFilter from "./SortFilter";
import OpenOnlyFilter from "./OpenOnlyFilter";
import {
  MARKET_STOPS,
  MARKET_DEFAULT_MIN_IDX,
  MARKET_DEFAULT_MAX_IDX,
} from "./FilterChipsMarket";

const FilterSidebarMarket = () => {
  return (
    <div className="space-y-6 px-4 py-4">
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">掲載状態</h3>
        <OpenOnlyFilter />
      </section>
      <div className="border-t border-gray-100" />
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">価格</h3>
        <PriceRangeFilter
          label="価格"
          stops={MARKET_STOPS}
          defaultMinIdx={MARKET_DEFAULT_MIN_IDX}
          defaultMaxIdx={MARKET_DEFAULT_MAX_IDX}
          variant="inline"
        />
      </section>
      <div className="border-t border-gray-100" />
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">並び替え</h3>
        <SortFilter variant="radio" />
      </section>
    </div>
  );
};

export default FilterSidebarMarket;
