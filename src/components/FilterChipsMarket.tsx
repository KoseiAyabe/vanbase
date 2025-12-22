import { ChevronDown } from 'lucide-react';
const chips = ["価格", "エリア", "並び替え"];

const FilterChipsMarket = () => {
  return (
    <div className="bg-white">
      <div className="mx-auto flex max-w-screen-sm flex-wrap gap-3 px-4 pb-4">
        {chips.map((chip) => (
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
