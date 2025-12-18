const SearchBar = () => {
  return (
    <div className="bg-white shadow-sm">
      <div className="mx-auto max-w-screen-sm px-4 pb-3 pt-4">
        <label htmlFor="search" className="sr-only">
          キーワード検索
        </label>
        <div className="flex items-center gap-3 rounded-xl bg-gray-100 px-4 py-3 text-gray-600">
          <svg
            aria-hidden
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-5 w-5 text-gray-400"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m9.75 16.5-5.25 5.25M6 10.5a4.5 4.5 0 1 0 9 0 4.5 4.5 0 0 0-9 0Z"
            />
          </svg>
          <input
            id="search"
            name="search"
            placeholder="キーワード検索…"
            className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
          />
        </div>
      </div>
    </div>
  );
};

export default SearchBar;
