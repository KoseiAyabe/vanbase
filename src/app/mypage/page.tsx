"use client";

import { type ComponentType, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  ChevronRight,
  CircleUserRound,
  FileText,
  Flag,
  Pencil,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import Link from "next/link";
import { supabaseAuth } from "@/lib/supabase/client";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import Footer from "@/components/Footer";

type MenuItem = {
  label: string;
  icon: ComponentType<{ className?: string }>;
};

const personalItems: MenuItem[] = [
  { label: "自分の投稿", icon: Pencil },
  { label: "保存した投稿", icon: Bookmark },
];

const accountItems: MenuItem[] = [
  { label: "アカウント設定", icon: Settings },
  { label: "通報履歴", icon: Flag },
];

const policyItems: MenuItem[] = [
  { label: "利用規約", icon: FileText },
  { label: "プライバシーポリシー", icon: Shield },
  { label: "コミュニティガイドライン", icon: Users },
];

const sectionTitleClass =
  "px-5 py-4 text-sm font-semibold text-gray-500";

const listItemClass =
  "flex w-full items-center justify-between border-t border-gray-200 px-5 py-4 text-left";


const MyPage = () => {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireProfile: false });
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState<string | null>(null);

  const handleLogout = async () => {
    await supabaseAuth.auth.signOut();
    router.push("/login");
  };

  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      const { data } = await supabaseAuth.auth.getSession();
      const session = data.session;
      if (!isMounted || !session) return;

      if (session.user?.email) {
        setEmail(session.user.email);
      }

      const res = await fetch("/api/profile/me", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (isMounted && res.ok) {
        const payload = await res.json();
        setUsername(payload?.profile?.username ?? null);
      }
    };

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
        読み込み中...
      </div>
    );
  }

  const renderMenuItems = (items: MenuItem[]) =>
    items.map((item) => {
      const Icon = item.icon;
      return (
        <button key={item.label} type="button" className={listItemClass}>
          <div className="flex items-center gap-3.5">
            <Icon className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-900">
              {item.label}
            </span>
          </div>
          <ChevronRight className="h-6 w-6 text-gray-400" />
        </button>
        );
    });

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="一覧に戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">マイページ</p>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-screen-sm pb-12">
        <section className="border-b border-gray-200 bg-white px-6 py-5 text-center">
          <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-gray-200">
            <CircleUserRound className="h-12 w-12 text-gray-500" />
          </div>
          <p className="mt-6 text-[24px] font-semibold tracking-[-0.015em] text-gray-900">
            {username || "ユーザー名未設定"}
          </p>
          {email && (
            <p className="mt-1 text-sm text-gray-500">{email}</p>
          )}
          <div className="mt-4 flex justify-center gap-10 text-[17px] font-medium text-gray-600">
            <p>投稿数：0件</p>
            <p>保存：0件</p>
          </div>
          <button
          type="button"
          onClick={handleLogout}
          className="mt-4 rounded-full bg-[#F90115] px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d80012]"
        >
          ログアウト
          </button>
        </section>

        <section className="mt-4 bg-white">
          <h2 className={sectionTitleClass}>個人コンテンツ</h2>
          {renderMenuItems(personalItems)}
        </section>

        <section className="mt-4 bg-white">
          <h2 className={sectionTitleClass}>アカウント</h2>
          {renderMenuItems(accountItems)}
        </section>

        <section className="mt-4 border-b border-gray-200 bg-white">
          <h2 className={sectionTitleClass}>ポリシー</h2>
          {renderMenuItems(policyItems)}
        </section>

        <Footer />
      </main>
    </div>
  );
};

export default MyPage;
