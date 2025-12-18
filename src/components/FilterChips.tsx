const chips = ["エリア", "家賃", "並び替え"];

const FilterChips = () => {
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
            <svg
              aria-hidden
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.6"
              stroke="currentColor"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m6 9 6 6 6-6"
              />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
};

export default FilterChips;
