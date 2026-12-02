"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { MapPin, DollarSign, Clock4 } from "lucide-react";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import { supabaseAuth } from "@/lib/supabase/client";
import ListingCard, {
  type ListingCardData,
  type StatusBadge,
} from "@/components/ListingCard";
import { getListingImage } from "@/lib/postImages";
import { convertAreaToJapanese } from "@/lib/translations";
import { formatDateTime } from "@/lib/formatters";
import type { ReactNode } from "react";

type PostRecord = {
  id: string;
  category: string;
  slug: string;
  title: string;
  status: string;
  area: string;
  money: number;
  description: string;
  updated_at: string;
  created_at: string;
  work_hours?: string | null;
  subtitle?: string | null;
  post_images?: { path: string; sort_order: number | null }[] | null;
};

type Cursor = { updated_at: string; id: string } | null;

type Tab = {
  key: string;
  label: string;
  badge: StatusBadge;
};

const TABS: Tab[] = [
  {
    key: "public",
    label: "公開中",
    badge: { label: "公開中", color: "bg-green-600/80" },
  },
  {
    key: "draft",
    label: "下書き",
    badge: { label: "下書き", color: "bg-yellow-500/80" },
  },
  {
    key: "deleted",
    label: "削除済み",
    badge: { label: "削除済み", color: "bg-red-600/80" },
  },
];

const STATUS_BADGE: Record<string, StatusBadge> = {
  open: { label: "公開中", color: "bg-green-600/80" },
  closed: { label: "募集終了", color: "bg-slate-500/80" },
  draft: { label: "下書き", color: "bg-yellow-500/80" },
  deleted: { label: "削除済み", color: "bg-red-600/80" },
};

function toListingCardData(post: PostRecord): ListingCardData {
  const imageUrl = getListingImage({
    post_images: post.post_images as Parameters<
      typeof getListingImage
    >[0]["post_images"],
  });

  return {
    title: post.title,
    area: convertAreaToJapanese(post.area),
    description: post.description,
    postedAt: formatDateTime(post.updated_at),
    imageUrl,
    slug: post.slug,
    subtitle: post.subtitle ?? undefined,
  };
}

type ExtendedCardData = ListingCardData & {
  money: number;
  workHours?: string | null;
  category: string;
};

function toExtendedCardData(post: PostRecord): ExtendedCardData {
  return {
    ...toListingCardData(post),
    money: post.money,
    workHours: post.work_hours,
    category: post.category,
  };
}

function renderMetadataByCategory(listing: ExtendedCardData): ReactNode {
  if (listing.category === "job") {
    return (
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3 text-[13px] font-medium text-gray-700">
          <div className="flex items-center gap-1.5 text-lg">
            <MapPin className="h-5 w-5 text-gray-400" />
            <span>{listing.area}</span>
          </div>
          <div className="flex items-center gap-1.5 text-lg">
            <DollarSign className="h-5 w-5 text-gray-400" />
            <span>
              {typeof listing.money === "number"
                ? listing.money.toFixed(1)
                : listing.money}
            </span>
          </div>
        </div>
        {listing.workHours && (
          <div className="flex items-center gap-1.5 text-lg text-[13px] font-medium text-gray-700">
            <Clock4 className="h-5 w-5 text-gray-400" />
            <span>{listing.workHours}</span>
          </div>
        )}
      </div>
    );
  }

  if (listing.category === "market") {
    return (
      <div className="grid grid-cols-2 gap-3 text-[13px] font-medium text-gray-700">
        <div className="flex items-center gap-1.5 text-lg">
          <DollarSign className="h-5 w-5 text-gray-400" />
          <span>{listing.money}</span>
        </div>
        <div className="flex items-center gap-1.5 text-lg">
          <MapPin className="h-5 w-5 text-gray-400" />
          <span>{listing.area}</span>
        </div>
      </div>
    );
  }

  // rent (default)
  return (
    <div className="grid grid-cols-2 gap-3 text-[13px] font-medium text-gray-700">
      <div className="flex items-center gap-1.5 text-lg">
        <MapPin className="h-5 w-5 text-gray-400" />
        <span>{listing.area}</span>
      </div>
      <div className="flex items-center gap-1.5 text-lg">
        <DollarSign className="h-5 w-5 text-gray-400" />
        <span>{listing.money}</span>
      </div>
    </div>
  );
}

const CATEGORY_BASE_PATH: Record<string, string> = {
  rent: "rent",
  job: "job",
  market: "market",
};

const MyPostsPage = () => {
  const { isChecking } = useAuthGuard();
  const [activeTab, setActiveTab] = useState(TABS[0].key);
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [nextCursor, setNextCursor] = useState<Cursor>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isFetchingRef = useRef(false);
  const changingRef = useRef<Set<string>>(new Set());

  const changeStatus = useCallback(
    async (postId: string, newStatus: string) => {
      if (changingRef.current.has(postId)) return;
      changingRef.current.add(postId);
      try {
        const { data: sessionData } = await supabaseAuth.auth.getSession();
        if (!sessionData.session) return;
        const res = await fetch(`/api/posts/${postId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionData.session.access_token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        });
        if (res.ok) {
          const staysInTab =
            activeTab === "public" &&
            (newStatus === "open" || newStatus === "closed");
          if (staysInTab) {
            setPosts((prev) =>
              prev.map((p) =>
                p.id === postId ? { ...p, status: newStatus } : p,
              ),
            );
          } else {
            setPosts((prev) => prev.filter((p) => p.id !== postId));
          }
        }
      } finally {
        changingRef.current.delete(postId);
      }
    },
    [activeTab],
  );

  const fetchPosts = useCallback(async (status: string, cursor?: Cursor) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setIsLoading(true);

    try {
      const { data: sessionData } = await supabaseAuth.auth.getSession();
      if (!sessionData.session) return;

      const params = new URLSearchParams({ status, limit: "10" });
      if (cursor) {
        params.set("cursor_updated_at", cursor.updated_at);
        params.set("cursor_id", cursor.id);
      }

      const res = await fetch(`/api/posts/my?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
      });

      if (!res.ok) return;

      const json = await res.json();
      const newPosts: PostRecord[] = json.posts;
      const newCursor: Cursor = json.nextCursor;

      if (cursor) {
        setPosts((prev) => [...prev, ...newPosts]);
      } else {
        setPosts(newPosts);
      }
      setNextCursor(newCursor);
      setHasMore(newCursor !== null);
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  }, []);

  const handleTabChange = (tabKey: string) => {
    if (tabKey === activeTab) return;
    setPosts([]);
    setNextCursor(null);
    setHasMore(true);
    setActiveTab(tabKey);
  };

  // Fetch on tab change
  useEffect(() => {
    if (isChecking) return;
    fetchPosts(activeTab);
  }, [activeTab, isChecking, fetchPosts]);

  // IntersectionObserver for infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetchingRef.current) {
          fetchPosts(activeTab, nextCursor);
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [activeTab, hasMore, nextCursor, fetchPosts]);

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f6f8]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const currentTab = TABS.find((t) => t.key === activeTab)!;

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
          <p className="text-base font-semibold text-gray-900">自分の投稿</p>
          <div className="w-16" />
        </div>

        {/* Tabs */}
        <nav className="bg-white shadow-sm">
          <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={`relative flex flex-1 items-center justify-center py-3 text-sm font-medium transition ${
                  activeTab === tab.key
                    ? "text-[var(--accent-strong)]"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
                {activeTab === tab.key ? (
                  <span className="absolute -bottom-[1px] left-1/2 h-0.5 w-12 -translate-x-1/2 rounded-full bg-[var(--accent-strong)]" />
                ) : null}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-screen-sm">
        {/* Post list */}
        {posts.length === 0 && !isLoading ? (
          <div className="px-6 py-16">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <p className="text-center text-sm text-gray-500">
                投稿はありません
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-0">
            {posts.map((post) => {
              const extendedData = toExtendedCardData(post);
              const basePath =
                CATEGORY_BASE_PATH[post.category] ?? post.category;

              const btnBase =
                "flex-1 rounded-lg py-2 text-xs font-semibold text-center transition";
              const blueBtn = `${btnBase} bg-blue-500 text-white hover:bg-blue-50 hover:text-blue-600`;
              const greenBtn = `${btnBase} bg-green-600/80 text-white hover:bg-green-50 hover:text-green-700`;
              const yellowBtn = `${btnBase} bg-yellow-500/80 text-white hover:bg-yellow-50 hover:text-yellow-700`;
              const redBtn = `${btnBase} bg-red-600/80 text-white hover:bg-red-50 hover:text-red-600`;

              const renderActions = () => (
                <div className="flex gap-2">
                  <Link
                    href={`/${basePath}/${post.slug}/edit`}
                    className={blueBtn}
                  >
                    編集
                  </Link>
                  {activeTab === "public" && post.status === "open" && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("この投稿を成約済みにしますか？"))
                            changeStatus(post.id, "closed");
                        }}
                        className={`${btnBase} bg-slate-500/80 text-white hover:bg-slate-50 hover:text-slate-600`}
                      >
                        募集終了
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("この投稿を下書きに戻しますか？"))
                            changeStatus(post.id, "draft");
                        }}
                        className={yellowBtn}
                      >
                        下書きに戻す
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("この投稿を削除しますか？"))
                            changeStatus(post.id, "deleted");
                        }}
                        className={redBtn}
                      >
                        削除
                      </button>
                    </>
                  )}
                  {activeTab === "public" && post.status === "closed" && (
                    <>
                      <button
                        type="button"
                        onClick={() => changeStatus(post.id, "open")}
                        className={greenBtn}
                      >
                        募集再開
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("この投稿を削除しますか？"))
                            changeStatus(post.id, "deleted");
                        }}
                        className={redBtn}
                      >
                        削除
                      </button>
                    </>
                  )}
                  {activeTab === "draft" && (
                    <>
                      <button
                        type="button"
                        onClick={() => changeStatus(post.id, "open")}
                        className={greenBtn}
                      >
                        公開
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("この投稿を削除しますか？"))
                            changeStatus(post.id, "deleted");
                        }}
                        className={redBtn}
                      >
                        削除
                      </button>
                    </>
                  )}
                  {activeTab === "deleted" && (
                    <>
                      <button
                        type="button"
                        onClick={() => changeStatus(post.id, "open")}
                        className={greenBtn}
                      >
                        公開
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("この投稿を下書きに戻しますか？"))
                            changeStatus(post.id, "draft");
                        }}
                        className={yellowBtn}
                      >
                        下書きに戻す
                      </button>
                    </>
                  )}
                </div>
              );

              return (
                <ListingCard
                  key={post.id}
                  listing={extendedData}
                  basePath={basePath}
                  statusBadge={STATUS_BADGE[post.status] ?? currentTab.badge}
                  renderMetadata={renderMetadataByCategory}
                  renderActions={renderActions}
                />
              );
            })}
          </div>
        )}

        {/* Loading spinner */}
        {isLoading && (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        )}

        {/* Sentinel for infinite scroll */}
        <div ref={sentinelRef} className="h-4" />
      </main>
    </div>
  );
};

export default MyPostsPage;
