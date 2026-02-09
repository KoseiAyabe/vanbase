"use client";

import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import { supabaseAuth } from "@/lib/supabase/client";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";

const MyPage = () => {
  const router = useRouter();
  const { isChecking } = useAuthGuard();

  const handleLogout = async () => {
    await supabaseAuth.auth.signOut();
    router.push("/login");
  };

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
        読み込み中...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <main className="mx-auto flex max-w-screen-sm flex-col items-center justify-center gap-4 px-6 py-20 text-center">
        <p className="text-lg font-semibold text-gray-800">マイページ</p>
        <p className="text-sm text-gray-500">
          ログイン後のマイページは今後追加予定です。
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-full bg-[#F90115] px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d80012]"
        >
          ログアウト
        </button>
      </main>
    </div>
  );
};

export default MyPage;
