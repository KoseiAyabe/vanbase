"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import { supabaseAuth } from "@/lib/supabase/client";

const MyPage = () => {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    supabaseAuth.auth
      .getSession()
      .then(({ data }) => {
        if (isMounted) {
          setIsAuthenticated(Boolean(data.session));
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsAuthenticated(false);
          setIsLoading(false);
        }
      });

    const { data: authListener } = supabaseAuth.auth.onAuthStateChange(
      (_event, session) => {
        if (isMounted) {
          setIsAuthenticated(Boolean(session));
        }
      },
    );

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabaseAuth.auth.signOut();
    router.push("/login");
  };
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
        {isLoading ? (
          <p className="text-xs text-gray-400">読み込み中...</p>
        ) : isAuthenticated ? (
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full bg-[#F90115] px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d80012]"
          >
            ログアウト
          </button>
        ) : (
          <p className="text-xs text-gray-400">
            ログインしていません。右上のアイコンからログインしてください。
          </p>
        )}
      </main>
    </div>
  );
};

export default MyPage;
