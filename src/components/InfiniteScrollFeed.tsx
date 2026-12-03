"use client";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";

// Lets a rendered item leave the list or change in place (My Posts status changes, unsaving)
export type FeedItemControls<T> = {
  remove: () => void;
  replace: (item: T) => void;
};

type Props<T extends { id: string }> = {
  // Items rendered on the server; leave out to load the first page in the browser
  initialItems?: T[];
  initialHasMore?: boolean;
  // offset is the number of items already in the list
  loadMore: (offset: number) => Promise<{ items: T[]; hasMore: boolean }>;
  renderItem: (item: T, controls: FeedItemControls<T>) => ReactNode;
  emptyMessage?: string;
  // The "N件" line above the list; off for the lists on My Page
  showCount?: boolean;
  // Number of matching posts on the server, when known
  total?: number;
};

/** A list that loads the next page when its end scrolls into view */
export default function InfiniteScrollFeed<T extends { id: string }>({
  initialItems = [],
  initialHasMore = true,
  loadMore,
  renderItem,
  emptyMessage = "表示できる投稿がありません。",
  showCount = true,
  total,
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

  const controlsFor = (id: string): FeedItemControls<T> => ({
    remove: () => setItems((prev) => prev.filter((item) => item.id !== id)),
    replace: (next) =>
      setItems((prev) => prev.map((item) => (item.id === id ? next : item))),
  });

  const isEmpty = items.length === 0 && !hasMore && !loading && !loadError;

  return (
    <>
      {showCount && items.length > 0 && (
        <div className="px-5 py-2 text-sm text-gray-400">
          {total !== undefined
            ? `${total}件の結果`
            : hasMore
              ? `${items.length}件を表示中`
              : `${items.length}件の結果`}
        </div>
      )}
      {isEmpty && (
        <div className="px-5 py-12 text-center text-sm text-gray-500">
          {emptyMessage}
        </div>
      )}
      {items.map((item) => renderItem(item, controlsFor(item.id)))}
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
