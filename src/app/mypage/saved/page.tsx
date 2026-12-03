"use client";

import { useState } from "react";
import InfiniteScrollFeed from "@/components/InfiniteScrollFeed";
import MyPageSubpage from "@/components/MyPageSubpage";
import PageLoading from "@/components/PageLoading";
import PostCard from "@/components/PostCard";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import { savedPostsLoader } from "@/lib/myPosts";
import type { PostFeedRecord } from "@/lib/supabase/types";

// Short pause so the user sees the bookmark empty before the card leaves the list
const REMOVE_DELAY_MS = 300;

export default function SavedPostsPage() {
  const { isChecking } = useAuthGuard();
  const [loadMore] = useState(savedPostsLoader);

  if (isChecking) return <PageLoading />;

  return (
    <MyPageSubpage title="保存した投稿">
      <main className="mx-auto max-w-screen-sm">
        <InfiniteScrollFeed<PostFeedRecord>
          loadMore={loadMore}
          showCount={false}
          emptyMessage="保存した投稿はありません"
          renderItem={(post, { remove }) => (
            <PostCard
              key={post.id}
              record={post}
              defaultSaved
              onSaveChange={(saved) => {
                if (!saved) setTimeout(remove, REMOVE_DELAY_MS);
              }}
            />
          )}
        />
      </main>
    </MyPageSubpage>
  );
}
