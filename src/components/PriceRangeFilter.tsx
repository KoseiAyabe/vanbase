"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";

type Props = {
  label: string;
  stops: number[];
  defaultMinIdx: number;
  defaultMaxIdx: number;
  prefix?: string;
  formatStop?: (value: number, index: number, total: number) => string;
  openEndedMin?: boolean;
  openEndedMax?: boolean;
  variant?: "chip" | "inline";
  className?: string;
};

const PriceRangeFilter = ({
  label,
  stops,
  defaultMinIdx,
  defaultMaxIdx,
  prefix = "$",
  formatStop,
  openEndedMin = false,
  openEndedMax = false,
  variant = "chip",
  className,
}: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const lastIdx = stops.length - 1;

  const urlToIdx = useCallback(
    (param: string | null, fallbackIdx: number) => {
      if (param == null) return fallbackIdx;
      const num = Number(param);
      const found = stops.indexOf(num);
      return found >= 0 ? found : fallbackIdx;
    },
    [stops],
  );

  const currentMinParam = searchParams?.get("minPrice") ?? null;
  const currentMaxParam = searchParams?.get("maxPrice") ?? null;
  const isFiltered = currentMinParam != null || currentMaxParam != null;

  const resolvedMinIdx = urlToIdx(currentMinParam, defaultMinIdx);
  const resolvedMaxIdx = urlToIdx(currentMaxParam, defaultMaxIdx);

  const [minIdx, setMinIdx] = useState(resolvedMinIdx);
  const [maxIdx, setMaxIdx] = useState(resolvedMaxIdx);
  const [prevResolved, setPrevResolved] = useState({
    min: resolvedMinIdx,
    max: resolvedMaxIdx,
  });

  // Sync the slider with the URL when it changes (adjusting state during render)
  if (
    prevResolved.min !== resolvedMinIdx ||
    prevResolved.max !== resolvedMaxIdx
  ) {
    setPrevResolved({ min: resolvedMinIdx, max: resolvedMaxIdx });
    setMinIdx(resolvedMinIdx);
    setMaxIdx(resolvedMaxIdx);
  }

  const fmt = useCallback(
    (idx: number) => {
      if (formatStop) return formatStop(stops[idx], idx, stops.length);
      return `${prefix}${stops[idx].toLocaleString()}`;
    },
    [stops, prefix, formatStop],
  );

  const chipLabel = isFiltered
    ? `${label}: ${fmt(resolvedMinIdx)}〜${fmt(resolvedMaxIdx)}`
    : label;

  const toPct = (idx: number) => (idx / lastIdx) * 100;

  const apply = useCallback(() => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");

    if (openEndedMin && minIdx === 0) {
      params.delete("minPrice");
    } else {
      params.set("minPrice", String(stops[minIdx]));
    }

    if (openEndedMax && maxIdx === lastIdx) {
      params.delete("maxPrice");
    } else {
      params.set("maxPrice", String(stops[maxIdx]));
    }

    router.push(`?${params.toString()}`);
    setOpen(false);
  }, [
    minIdx,
    maxIdx,
    stops,
    lastIdx,
    openEndedMin,
    openEndedMax,
    searchParams,
    router,
  ]);

  const reset = useCallback(() => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.delete("minPrice");
    params.delete("maxPrice");
    router.push(`?${params.toString()}`);
    setOpen(false);
  }, [searchParams, router]);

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

  const startDrag = (
    thumb: "min" | "max",
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    e.preventDefault();
    const track = trackRef.current;
    if (!track) return;

    const resolve = (ev: PointerEvent) => {
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(
        1,
        Math.max(0, (ev.clientX - rect.left) / rect.width),
      );
      return Math.round(ratio * lastIdx);
    };

    const onMove = (ev: PointerEvent) => {
      const idx = resolve(ev);
      if (thumb === "min") {
        setMinIdx((prev) => {
          const clamped = Math.min(idx, maxIdx);
          return clamped !== prev ? clamped : prev;
        });
      } else {
        setMaxIdx((prev) => {
          const clamped = Math.max(idx, minIdx);
          return clamped !== prev ? clamped : prev;
        });
      }
    };

    const onUp = () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
    };

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  };

  const minPct = toPct(minIdx);
  const maxPct = toPct(maxIdx);

  // サイドバー用インライン表示
  if (variant === "inline") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm font-semibold text-gray-900">
          <span>{fmt(minIdx)}</span>
          <span className="text-gray-400">〜</span>
          <span>{fmt(maxIdx)}</span>
        </div>
        <div ref={trackRef} className="relative h-6 touch-none select-none">
          <div className="absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-gray-200" />
          <div
            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--accent-strong)]"
            style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}
          />
          <div
            role="slider"
            tabIndex={0}
            aria-label="最小金額"
            aria-valuenow={stops[minIdx]}
            className="absolute top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-[var(--accent-strong)] bg-white shadow active:cursor-grabbing"
            style={{ left: `${minPct}%` }}
            onPointerDown={(e) => startDrag("min", e)}
          />
          <div
            role="slider"
            tabIndex={0}
            aria-label="最大金額"
            aria-valuenow={stops[maxIdx]}
            className="absolute top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-[var(--accent-strong)] bg-white shadow active:cursor-grabbing"
            style={{ left: `${maxPct}%` }}
            onPointerDown={(e) => startDrag("max", e)}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={reset}
            className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            リセット
          </button>
          <button
            type="button"
            onClick={apply}
            className="flex-1 rounded-lg bg-[var(--accent-strong)] px-3 py-2 text-sm font-semibold text-white transition hover:brightness-95"
          >
            適用
          </button>
        </div>
      </div>
    );
  }

  // チップ表示（デフォルト）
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
        <span className="truncate">{chipLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>{fmt(minIdx)}</span>
              <span className="text-gray-400">〜</span>
              <span>{fmt(maxIdx)}</span>
            </div>
            <div ref={trackRef} className="relative h-6 touch-none select-none">
              <div className="absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-gray-200" />
              <div
                className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--accent-strong)]"
                style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}
              />
              <div
                role="slider"
                tabIndex={0}
                aria-label="最小金額"
                aria-valuenow={stops[minIdx]}
                className="absolute top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-[var(--accent-strong)] bg-white shadow active:cursor-grabbing"
                style={{ left: `${minPct}%` }}
                onPointerDown={(e) => startDrag("min", e)}
              />
              <div
                role="slider"
                tabIndex={0}
                aria-label="最大金額"
                aria-valuenow={stops[maxIdx]}
                className="absolute top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-[var(--accent-strong)] bg-white shadow active:cursor-grabbing"
                style={{ left: `${maxPct}%` }}
                onPointerDown={(e) => startDrag("max", e)}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={reset}
                className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
              >
                リセット
              </button>
              <button
                type="button"
                onClick={apply}
                className="flex-1 rounded-lg bg-[var(--accent-strong)] px-3 py-2 text-sm font-semibold text-white transition hover:brightness-95"
              >
                適用
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriceRangeFilter;
