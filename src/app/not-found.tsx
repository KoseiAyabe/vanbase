"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f5f6f8] px-6 text-gray-900">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm ring-1 ring-black/5 text-center">
        <p className="text-6xl font-bold text-[var(--accent-strong)]">404</p>
        <p className="mt-3 text-lg font-semibold text-gray-800">
          ページが見つかりません
        </p>
        <p className="mt-2 text-sm text-gray-500">
          このページは存在しないか、削除された可能性があります。
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-strong)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <Home className="h-4 w-4" />
            トップページへ
          </Link>
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <ArrowLeft className="h-4 w-4" />
            前のページに戻る
          </button>
        </div>
      </div>
    </div>
  );
}
