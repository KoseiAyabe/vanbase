"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "賃貸" },
  { href: "/job", label: "仕事" },
  { href: "/market", label: "売買" },
  { href: "/mypage", label: "マイページ" },
];

const PrimaryTabs = () => {
  const pathname = usePathname();

  return (
    <nav className="bg-white shadow-sm">
      <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4">
        {tabs.map((tab) => {
          const isActive =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`relative flex flex-1 items-center justify-center py-3 text-sm font-medium transition ${
                isActive
                  ? "text-[var(--accent-strong)]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
              {isActive ? (
                <span className="absolute -bottom-[1px] left-1/2 h-0.5 w-12 -translate-x-1/2 rounded-full bg-[var(--accent-strong)]" />
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default PrimaryTabs;
