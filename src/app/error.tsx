"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCw } from "lucide-react";

type Props = {
  error: unknown;
  retry: () => void;
};

/** Shown when a page cannot be loaded, such as when the database does not respond */
export default function ErrorPage({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-6 text-gray-900">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-black/5">
        <p className="text-lg font-semibold text-gray-800">
          ページを読み込めませんでした
        </p>
        <p className="mt-2 text-sm text-gray-500">
          時間をおいて、もう一度お試しください。
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            onClick={retry}
            className="flex items-center justify-center gap-2 rounded-xl bg-accent-strong px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <RotateCw className="h-4 w-4" />
            もう一度読み込む
          </button>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Home className="h-4 w-4" />
            トップページへ
          </Link>
        </div>
      </div>
    </div>
  );
}
