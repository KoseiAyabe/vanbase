import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

type Props = {
  title: string;
  // Shown under the title inside the sticky header (the My Posts tabs)
  tabs?: ReactNode;
  children: ReactNode;
};

/** Frame of the pages under My Page: a sticky header that leads back to My Page */
export default function MyPageSubpage({ title, tabs, children }: Props) {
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
          <p className="text-base font-semibold text-gray-900">{title}</p>
          <div className="w-16" />
        </div>
        {tabs}
      </header>
      {children}
    </div>
  );
}

/** Shown while the sign-in check runs */
export function MyPageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f6f8]">
      <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
    </div>
  );
}
