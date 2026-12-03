"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import {
  AREA_OPTIONS,
  AREA_VALUES,
  convertAreaToJapanese,
} from "@/lib/translations";

type Props = {
  // "chip": a button with a dropdown checklist (mobile); "inline": a checklist that applies at once (sidebar)
  variant?: "chip" | "inline";
  className?: string;
};

const CHECKBOX = "h-4 w-4 accent-accent-strong";

/** Filter the list by one or more of the 11 areas, kept in the URL as ?areas=downtown,kitsilano */
const AreaFilter = ({ variant = "chip", className }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const current = (searchParams?.get("areas") ?? "")
    .split(",")
    .filter((area) => AREA_VALUES.includes(area));
  // The chip's dropdown edits a draft and applies it with 適用
  const [draft, setDraft] = useState<string[]>(current);

  const apply = (areas: string[]) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    const ordered = AREA_VALUES.filter((area) => areas.includes(area));
    if (ordered.length > 0) params.set("areas", ordered.join(","));
    else params.delete("areas");
    router.push(`?${params.toString()}`);
    setOpen(false);
  };

  const toggle = (list: string[], area: string) =>
    list.includes(area) ? list.filter((a) => a !== area) : [...list, area];

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const checklist = (selected: string[], onToggle: (area: string) => void) => (
    <div className="grid grid-cols-2 gap-x-3 gap-y-2">
      {AREA_VALUES.map((area, index) => (
        <label
          key={area}
          className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
        >
          <input
            type="checkbox"
            checked={selected.includes(area)}
            onChange={() => onToggle(area)}
            className={CHECKBOX}
          />
          <span
            className={
              selected.includes(area) ? "font-semibold text-accent-strong" : ""
            }
          >
            {AREA_OPTIONS[index]}
          </span>
        </label>
      ))}
    </div>
  );

  if (variant === "inline") {
    return checklist(current, (area) => apply(toggle(current, area)));
  }

  const isFiltered = current.length > 0;
  const chipLabel =
    current.length === 0
      ? "エリア"
      : current.length === 1
        ? convertAreaToJapanese(current[0])
        : `エリア (${current.length})`;

  return (
    <div className={`relative ${className ?? ""}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => {
          setDraft(current);
          setOpen(!open);
        }}
        className={`flex w-full items-center justify-center gap-1 rounded-full px-3 py-2 text-sm font-medium shadow-sm transition ${
          isFiltered
            ? "bg-accent-strong text-white ring-1 ring-accent-strong"
            : "bg-accent-soft text-accent-strong ring-1 ring-accent-strong/10 hover:bg-accent-soft/80"
        }`}
      >
        <span className="truncate">{chipLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute top-full left-1/2 z-50 mt-2 w-72 -translate-x-1/2 space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
          {checklist(draft, (area) => setDraft(toggle(draft, area)))}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => apply([])}
              className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              リセット
            </button>
            <button
              type="button"
              onClick={() => apply(draft)}
              className="flex-1 rounded-lg bg-accent-strong px-3 py-2 text-sm font-semibold text-white transition hover:brightness-95"
            >
              適用
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AreaFilter;
