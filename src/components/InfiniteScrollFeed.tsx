"use client";
import { useEffect, useRef, useState } from "react";

type Props<T extends { id: string }> = {
  initialItems: T[];
  initialHasMore: boolean;
  loadMore: (offset: number) => Promise<{ items: T[]; hasMore: boolean }>;
  renderItem: (item: T) => React.ReactNode;
};

export default function InfiniteScrollFeed<T extends { id: string }>({
  initialItems,
  initialHasMore,
  loadMore,
  renderItem,
}: Props<T>) {
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Refs to avoid stale closures in the observer callback
  const loadMoreRef = useRef(loadMore);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(initialHasMore);
  const itemsLengthRef = useRef(initialItems.length);

  // Keep refs in sync with latest render values
  loadMoreRef.current = loadMore;
  hasMoreRef.current = hasMore;
  itemsLengthRef.current = items.length;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      if (!hasMoreRef.current || loadingRef.current) return;

      loadingRef.current = true;
      setLoading(true);
      setLoadError(false);

      loadMoreRef
        .current(itemsLengthRef.current)
        .then(({ items: newItems, hasMore: newHasMore }) => {
          setItems((prev) => [...prev, ...newItems]);
          setHasMore(newHasMore);
        })
        .catch(() => setLoadError(true))
        .finally(() => {
          loadingRef.current = false;
          setLoading(false);
        });
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  if (items.length === 0) {
    return (
      <div className="px-5 py-12 text-center text-sm text-gray-500">
        表示できる投稿がありません。
      </div>
    );
  }

  return (
    <>
      <div className="px-5 py-2 text-sm text-gray-400">
        {hasMore ? `${items.length}件を表示中` : `${items.length}件の結果`}
      </div>
      {items.map(renderItem)}
      <div ref={sentinelRef} className="h-4" />
      {loading && (
        <div className="px-5 py-4 text-center text-sm text-gray-400">
          読み込み中...
        </div>
      )}
      {loadError && (
        <div className="px-5 py-4 text-center text-sm text-red-500">
          読み込みに失敗しました。
        </div>
      )}
    </>
  );
}
