"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";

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
  // Blocks a second request before the loading state has re-rendered
  const loadingRef = useRef(false);

  // Effect event: always sees the latest items, hasMore and loadMore without re-creating the observer
  const handleIntersect = useEffectEvent(() => {
    if (!hasMore || loadingRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    setLoadError(false);

    loadMore(items.length)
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

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) handleIntersect();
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
