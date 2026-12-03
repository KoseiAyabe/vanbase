"use client";

import { useEffect, useState, type ComponentType } from "react";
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
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import { useAuth } from "@/lib/auth/AuthContext";
import { getAvatarUrl } from "@/lib/avatarImage";
import Footer from "@/components/Footer";
import { MyPageLoading } from "@/components/MyPageSubpage";
import { fetchMyCounts } from "@/lib/myPosts";

type MenuItem = {
  label: string;
  icon: ComponentType<{ className?: string }>;
  href: string;
};

const personalItems: MenuItem[] = [
  { label: "自分の投稿", icon: Pencil, href: "/mypage/myposts" },
  { label: "保存した投稿", icon: Bookmark, href: "/mypage/saved" },
];

const accountItems: MenuItem[] = [
  { label: "アカウント設定", icon: Settings, href: "/mypage/settings" },
  { label: "通報履歴", icon: Flag, href: "/mypage/reports" },
];

const policyItems: MenuItem[] = [
  { label: "利用規約", icon: FileText, href: "/terms" },
  { label: "プライバシーポリシー", icon: Shield, href: "/privacy" },
  { label: "コミュニティガイドライン", icon: Users, href: "/guidelines" },
];

const SECTION_TITLE_CLASS = "px-5 py-4 text-sm font-semibold text-gray-500";

const listItemClass =
  "flex w-full items-center justify-between border-t border-gray-200 px-5 py-4 text-left";

const MyPage = () => {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireProfile: false });
  const { user, profile } = useAuth();
  const username = profile?.username ?? null;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (isChecking) return <MyPageLoading />;

  const renderMenuItems = (items: MenuItem[]) =>
    items.map((item) => {
      const Icon = item.icon;
      return (
        <Link key={item.label} href={item.href} className={listItemClass}>
          <div className="flex items-center gap-3.5">
            <Icon className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-900">
              {item.label}
            </span>
          </div>
          <ChevronRight className="h-6 w-6 text-gray-400" />
        </Link>
      );
    });

  return (
    <div className="min-h-screen bg-surface text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-700 transition hover:text-accent-strong"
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
          <div className="mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-gray-200">
            {profile?.avatar_url ? (
              <Image
                src={getAvatarUrl(profile.avatar_url, profile.updated_at)}
                alt="アバター"
                width={128}
                height={128}
                className="h-full w-full object-cover"
                unoptimized
              />
            ) : (
              <CircleUserRound className="h-12 w-12 text-gray-500" />
            )}
          </div>
          <p className="mt-6 text-[24px] font-semibold tracking-[-0.015em] text-gray-900">
            {username || "ユーザー名未設定"}
          </p>
          {user?.email && (
            <p className="mt-1 text-sm text-gray-500">{user.email}</p>
          )}
          <MyCounts />
          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 rounded-full bg-brand px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
          >
            ログアウト
          </button>
        </section>

        <section className="mt-4 bg-white">
          <h2 className={SECTION_TITLE_CLASS}>個人コンテンツ</h2>
          {renderMenuItems(personalItems)}
        </section>

        <section className="mt-4 bg-white">
          <h2 className={SECTION_TITLE_CLASS}>アカウント</h2>
          {renderMenuItems(accountItems)}
        </section>

        <section className="mt-4 border-b border-gray-200 bg-white">
          <h2 className={SECTION_TITLE_CLASS}>ポリシー</h2>
          {renderMenuItems(policyItems)}
        </section>

        <Footer />
      </main>
    </div>
  );
};

export default MyPage;

// Numbers of the user's posts and saved posts, loaded once My Page opens
function MyCounts() {
  const [counts, setCounts] = useState<{ posts: number; saved: number } | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    fetchMyCounts().then((result) => {
      if (!cancelled) setCounts(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const show = (count: number | undefined) =>
    count === undefined ? "–" : `${count}件`;

  return (
    <div className="mt-4 flex justify-center gap-10 text-[17px] font-medium text-gray-600">
      <p>投稿数：{show(counts?.posts)}</p>
      <p>保存：{show(counts?.saved)}</p>
    </div>
  );
}
