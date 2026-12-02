"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { MapPin, DollarSign, Clock4 } from "lucide-react";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import { supabaseAuth } from "@/lib/supabase/client";
import ListingCard, { type ListingCardData } from "@/components/ListingCard";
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

type Cursor = { created_at: string; id: string } | null;

const CATEGORY_BASE_PATH: Record<string, string> = {
  rent: "rent",
  job: "job",
  market: "market",
};

type ExtendedCardData = ListingCardData & {
  money: number;
  workHours?: string | null;
  category: string;
};

function toExtendedCardData(post: PostRecord): ExtendedCardData {
  const imageUrl = getListingImage({
    post_images: post.post_images as Parameters<
      typeof getListingImage
    >[0]["post_images"],
  });

  return {
    id: post.id,
    title: post.title,
    area: convertAreaToJapanese(post.area),
    description: post.description,
    postedAt: formatDateTime(post.updated_at),
    imageUrl,
    slug: post.slug,
    subtitle: post.subtitle ?? undefined,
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

const SavedPostsPage = () => {
  const { isChecking } = useAuthGuard();
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [nextCursor, setNextCursor] = useState<Cursor>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isFetchingRef = useRef(false);

  const fetchPosts = useCallback(async (cursor?: Cursor) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setIsLoading(true);

    try {
      const { data: sessionData } = await supabaseAuth.auth.getSession();
      if (!sessionData.session) return;

      const params = new URLSearchParams();
      if (cursor) {
        params.set("cursor_created_at", cursor.created_at);
        params.set("cursor_id", cursor.id);
      }

      const res = await fetch(`/api/saved-posts?${params.toString()}`, {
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

  useEffect(() => {
    if (isChecking) return;
    fetchPosts();
  }, [isChecking, fetchPosts]);

  // IntersectionObserver for infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetchingRef.current) {
          fetchPosts(nextCursor);
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, nextCursor, fetchPosts]);

  const handleSaveChange = useCallback((postId: string, saved: boolean) => {
    if (!saved) {
      // Small delay so the user sees the heart unfill
      setTimeout(() => {
        setPosts((prev) => prev.filter((p) => p.id !== postId));
      }, 300);
    }
  }, []);

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f6f8]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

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

      <main className="mx-auto max-w-screen-sm">
        {posts.length === 0 && !isLoading ? (
          <div className="px-6 py-16">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <p className="text-center text-sm text-gray-500">
                保存した投稿はありません
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-0">
            {posts.map((post) => {
              const extendedData = toExtendedCardData(post);
              const basePath =
                CATEGORY_BASE_PATH[post.category] ?? post.category;

              return (
                <ListingCard
                  key={post.id}
                  listing={extendedData}
                  basePath={basePath}
                  renderMetadata={renderMetadataByCategory}
                  defaultSaved
                  onSaveChange={(saved) => handleSaveChange(post.id, saved)}
                />
              );
            })}
          </div>
        )}

        {isLoading && (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        )}

        <div ref={sentinelRef} className="h-4" />
      </main>
    </div>
  );
};

export default SavedPostsPage;
