"use client";

import PriceRangeFilter from "./PriceRangeFilter";
import SortFilter from "./SortFilter";
import OpenOnlyFilter from "./OpenOnlyFilter";
import {
  JOB_STOPS,
  JOB_DEFAULT_MIN_IDX,
  JOB_DEFAULT_MAX_IDX,
  formatJobStop,
} from "./FilterChipsJob";

const FilterSidebarJob = () => {
  return (
    <div className="space-y-6 px-4 py-4">
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">掲載状態</h3>
        <OpenOnlyFilter />
      </section>
      <div className="border-t border-gray-100" />
      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">時給</h3>
        <PriceRangeFilter
          label="時給"
          stops={JOB_STOPS}
          defaultMinIdx={JOB_DEFAULT_MIN_IDX}
          defaultMaxIdx={JOB_DEFAULT_MAX_IDX}
          formatStop={formatJobStop}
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

export default FilterSidebarJob;
