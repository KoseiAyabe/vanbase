"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const SavedPostsPage = () => {
  return (
    <div className="min-h-screen bg-[#f5f6f8] text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4 py-3">
          <Link
            href="/mypage"
            className="flex items-center gap-2 text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="マイページに戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">保存した投稿</p>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-screen-sm px-6 py-16">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <p className="text-center text-sm text-gray-500">
            保存した投稿機能は準備中です。
          </p>
        </div>
      </main>
    </div>
  );
};

export default SavedPostsPage;
