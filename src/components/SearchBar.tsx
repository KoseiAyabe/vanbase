import { Search } from 'lucide-react';

const SearchBar = () => {
  return (
    <div className="bg-white shadow-sm">
      <div className="mx-auto max-w-screen-sm px-4 pb-3 pt-4">
        <label htmlFor="search" className="sr-only">
          キーワード検索
        </label>
        <div className="flex items-center gap-3 rounded-xl bg-gray-100 px-4 py-3 text-gray-600">
          <Search className="h-5 w-5 text-gray-400" />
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
