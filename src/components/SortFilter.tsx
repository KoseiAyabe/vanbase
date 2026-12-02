"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Check } from "lucide-react";

export type SortOption = {
  value: string;
  label: string;
};

const SORT_OPTIONS: SortOption[] = [
  { value: "newest", label: "新しい順" },
  { value: "oldest", label: "古い順" },
  { value: "price_asc", label: "金額の安い順" },
  { value: "price_desc", label: "金額の高い順" },
];

const DEFAULT_SORT = "newest";

type Props = {
  variant?: "chip" | "radio";
  className?: string;
};

const SortFilter = ({ variant = "chip", className }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const current = searchParams?.get("sort") ?? DEFAULT_SORT;
  const isFiltered = current !== DEFAULT_SORT;
  const currentLabel =
    SORT_OPTIONS.find((o) => o.value === current)?.label ?? "新しい順";

  const select = (value: string) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    if (value === DEFAULT_SORT) {
      params.delete("sort");
    } else {
      params.set("sort", value);
    }
    router.push(`?${params.toString()}`);
    setOpen(false);
  };

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  if (variant === "radio") {
    return (
      <div className="space-y-2">
        {SORT_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-3"
          >
            <input
              type="radio"
              name="sort"
              value={option.value}
              checked={current === option.value}
              onChange={() => select(option.value)}
              className="h-4 w-4 accent-[var(--accent-strong)]"
            />
            <span
              className={`text-sm ${
                current === option.value
                  ? "font-semibold text-[var(--accent-strong)]"
                  : "text-gray-700"
              }`}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    );
  }

  return (
    <div className={`relative ${className ?? ""}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`flex w-full items-center justify-center gap-1 rounded-full px-3 py-2 text-sm font-medium shadow-sm transition ${
          isFiltered
            ? "bg-[var(--accent-strong)] text-white ring-1 ring-[var(--accent-strong)]"
            : "bg-[var(--accent-soft)] text-[var(--accent-strong)] ring-1 ring-[var(--accent-strong)]/10 hover:bg-[var(--accent-soft)]/80"
        }`}
      >
        <span className="truncate">
          {isFiltered ? currentLabel : "並び替え"}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute top-full right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => select(option.value)}
              className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm transition hover:bg-gray-50 ${
                current === option.value
                  ? "font-semibold text-[var(--accent-strong)]"
                  : "text-gray-700"
              }`}
            >
              {option.label}
              {current === option.value && (
                <Check className="h-4 w-4 text-[var(--accent-strong)]" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SortFilter;
