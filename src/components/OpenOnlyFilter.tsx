"use client";

import { useRouter, useSearchParams } from "next/navigation";

const OpenOnlyFilter = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const checked = searchParams?.get("openOnly") === "true";

  const toggle = () => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    if (checked) {
      params.delete("openOnly");
    } else {
      params.set("openOnly", "true");
    }
    router.push(`?${params.toString()}`);
  };

  return (
    <label className="flex cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={toggle}
        className="h-4 w-4 accent-[var(--accent-strong)]"
      />
      <span
        className={`text-sm ${
          checked
            ? "font-semibold text-[var(--accent-strong)]"
            : "text-gray-700"
        }`}
      >
        募集中のみ表示
      </span>
    </label>
  );
};

export default OpenOnlyFilter;
