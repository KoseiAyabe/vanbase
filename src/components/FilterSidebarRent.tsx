"use client";

import PriceRangeFilter from "./PriceRangeFilter";
import SortFilter from "./SortFilter";
import OpenOnlyFilter from "./OpenOnlyFilter";
import {
  RENT_STOPS,
  RENT_DEFAULT_MIN_IDX,
  RENT_DEFAULT_MAX_IDX,
  formatRentStop,
} from "./FilterChipsRent";

const FilterSidebarRent = () => {
  return (
    <div className="space-y-6 px-4 py-4">
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">掲載状態</h3>
        <OpenOnlyFilter />
      </section>
      <div className="border-t border-gray-100" />
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">家賃</h3>
        <PriceRangeFilter
          label="家賃"
          stops={RENT_STOPS}
          defaultMinIdx={RENT_DEFAULT_MIN_IDX}
          defaultMaxIdx={RENT_DEFAULT_MAX_IDX}
          formatStop={formatRentStop}
          openEndedMin
          openEndedMax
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

export default FilterSidebarRent;
