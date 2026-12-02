"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

const GuidelinesPage = () => {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4 py-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="前のページに戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">戻る</span>
          </button>
          <p className="text-base font-semibold text-gray-900">
            コミュニティガイドライン
          </p>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-screen-sm px-6 py-16">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <p className="text-center text-sm text-gray-500">
            コミュニティガイドラインページは準備中です。
          </p>
        </div>
      </main>
    </div>
  );
};

export default GuidelinesPage;
