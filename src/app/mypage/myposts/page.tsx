"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import InfiniteScrollFeed from "@/components/InfiniteScrollFeed";
import MyPageSubpage from "@/components/MyPageSubpage";
import PageLoading from "@/components/PageLoading";
import MyPostActions from "@/components/MyPostActions";
import PostCard from "@/components/PostCard";
import PostSavedNotice from "@/components/PostSavedNotice";
import { PUBLIC_POST_STATUSES, type PostStatus } from "@/config/posts";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import { myPostsLoader, type MyPostsTab } from "@/lib/myPosts";
import { getMyPostStatusBadge } from "@/lib/postStatus";
import type { PostFeedRecord } from "@/lib/supabase/types";

const TABS: { key: MyPostsTab; label: string }[] = [
  { key: "public", label: "公開中" },
  { key: "draft", label: "下書き" },
  { key: "deleted", label: "削除済み" },
];

// The tab to open first: the post form sends ?tab=draft after saving a draft
function initialTab(param: string | null | undefined): MyPostsTab {
  return TABS.find(({ key }) => key === param)?.key ?? "public";
}

function belongsToTab(status: PostStatus, tab: MyPostsTab): boolean {
  return tab === "public"
    ? PUBLIC_POST_STATUSES.includes(status)
    : status === tab;
}

export default function MyPostsPage() {
  const { isChecking } = useAuthGuard();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<MyPostsTab>(() =>
    initialTab(searchParams?.get("tab")),
  );

  if (isChecking) return <PageLoading />;

  return (
    <MyPageSubpage
      title="自分の投稿"
      tabs={
        <nav className="bg-white shadow-sm">
          <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`relative flex flex-1 items-center justify-center py-3 text-sm font-medium transition ${
                  tab === key
                    ? "text-accent-strong"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {label}
                {tab === key && (
                  <span className="absolute -bottom-[1px] left-1/2 h-0.5 w-12 -translate-x-1/2 rounded-full bg-accent-strong" />
                )}
              </button>
            ))}
          </div>
        </nav>
      }
    >
      <main className="mx-auto max-w-screen-sm">
        <PostSavedNotice />
        {/* A new key starts the list over for each tab */}
        <MyPostsFeed key={tab} tab={tab} />
      </main>
    </MyPageSubpage>
  );
}

function MyPostsFeed({ tab }: { tab: MyPostsTab }) {
  const [loadMore] = useState(() => myPostsLoader(tab));

  return (
    <InfiniteScrollFeed<PostFeedRecord>
      loadMore={loadMore}
      showCount={false}
      emptyMessage="投稿はありません"
      renderItem={(post, { remove, replace }) => (
        <PostCard
          key={post.id}
          record={post}
          showSave={false}
          isPublic={PUBLIC_POST_STATUSES.includes(post.status)}
          statusBadge={getMyPostStatusBadge(post.status, post.category)}
          renderActions={() => (
            <MyPostActions
              post={post}
              // The post moves to another tab unless the new status still belongs here
              onChanged={(status) =>
                belongsToTab(status, tab)
                  ? replace({ ...post, status })
                  : remove()
              }
            />
          )}
        />
      )}
    />
  );
}
