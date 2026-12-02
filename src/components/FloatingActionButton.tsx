"use client";

import { useEffect, useRef, useState } from "react";
import { Briefcase, Building2, Plus, ShoppingBag } from "lucide-react";

const actions = [
  { label: "賃貸募集", icon: Building2, href: "/rent/new" },
  { label: "仕事募集", icon: Briefcase, href: "/job/new" },
  { label: "物を売る", icon: ShoppingBag, href: "/market/new" },
];

const FloatingActionButton = () => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const positions = [
    { x: -17, y: -210 },
    { x: -17, y: -140 },
    { x: -17, y: -70 },
  ];

  return (
    <div className="fixed right-6 bottom-6 z-30">
      <div
        ref={containerRef}
        className="relative flex items-center justify-center"
      >
        <div
          aria-hidden
          className={`absolute inset-[-12px] rounded-full bg-[var(--accent-soft)]/25 blur-2xl transition-all duration-500 ${
            open ? "scale-150 opacity-100" : "scale-50 opacity-0"
          }`}
        />

        {actions.map((action, index) => {
          const Icon = action.icon;
          const { x, y } = positions[index];
          return (
            <a
              key={action.label}
              href={action.href}
              onClick={(event) => {
                if (!action.href || action.href === "#") {
                  event.preventDefault();
                }
              }}
              className={`${
                open ? "pointer-events-auto" : "pointer-events-none"
              } group absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-full bg-[var(--accent-strong)]/95 px-4 py-3 text-sm font-semibold text-white shadow-[var(--accent-strong)]/35 shadow-lg backdrop-blur transition-all duration-[420ms] ${open ? "opacity-100" : "opacity-0"}`}
              style={{
                transform: `translate(${open ? x : 0}px, ${open ? y : 0}px)`,
                transitionDelay: open
                  ? `${index * 70}ms`
                  : `${150 - index * 50}ms`,
                boxShadow: "0 14px 35px -12px var(--accent-soft)",
              }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-soft)] text-white shadow-[var(--accent-strong)]/30 shadow-md transition duration-300 group-hover:scale-105">
                <Icon
                  className="h-5 w-5 text-[var(--accent-strong)]"
                  aria-hidden
                />
              </span>
              <span className="whitespace-nowrap">{action.label}</span>
            </a>
          );
        })}

        <button
          type="button"
          aria-label="新規投稿"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className={`relative flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-strong)] text-white shadow-[0_18px_45px_-18px_var(--accent-strong)] transition-all duration-300 ease-out ${
            open ? "scale-[1.08] rotate-45" : "hover:scale-105"
          }`}
        >
          <span
            aria-hidden
            className={`absolute inset-0 rounded-full border border-white/30 transition-opacity duration-500 ${
              open ? "opacity-0" : "opacity-100"
            }`}
          />
          <Plus
            className="h-7 w-7 text-[var(--accent-soft)]"
            strokeWidth={2.5}
          />
        </button>
      </div>
    </div>
  );
};
export default FloatingActionButton;
