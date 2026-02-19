"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

const SearchBar = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentQuery = searchParams?.get("q") ?? "";
  const [value, setValue] = useState(currentQuery);

  const submit = () => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    const trimmed = value.trim();
    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }
    router.push(`?${params.toString()}`);
  };

  const clear = () => {
    setValue("");
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.delete("q");
    router.push(`?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="bg-white shadow-sm">
      <div className="mx-auto max-w-screen-sm px-4 pb-3 pt-4">
        <label htmlFor="search" className="sr-only">
          キーワード検索
        </label>
        <div className="flex items-center gap-3 rounded-xl bg-gray-100 px-4 py-3 text-gray-600">
          <Search
            className="h-5 w-5 shrink-0 cursor-pointer text-gray-400"
            onClick={submit}
          />
          <input
            id="search"
            name="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="キーワード検索…"
            className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
          />
          {value && (
            <X
              className="h-4 w-4 shrink-0 cursor-pointer text-gray-400"
              onClick={clear}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchBar;
