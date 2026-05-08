"use client";
import { useCallback } from "react";
import InfiniteScrollFeed from "@/components/InfiniteScrollFeed";
import MarketListingCard from "@/components/MarketListingCard";
import { fetchMarketListings } from "@/lib/market";
import type { MarketSummary } from "@/lib/market";

export const PAGE_SIZE = 20;

type Props = {
  initialListings: MarketSummary[];
  initialHasMore: boolean;
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
  sort?: string;
  openOnly?: boolean;
};

export default function MarketListingsFeed({
  initialListings,
  initialHasMore,
  minPrice,
  maxPrice,
  keyword,
  sort,
  openOnly,
}: Props) {
  const loadMore = useCallback(
    async (offset: number) => {
      const items = await fetchMarketListings({
        minPrice,
        maxPrice,
        keyword,
        sort,
        limit: PAGE_SIZE,
        offset,
        openOnly,
      });
      return { items, hasMore: items.length === PAGE_SIZE };
    },
    [minPrice, maxPrice, keyword, sort, openOnly],
  );

  return (
    <InfiniteScrollFeed
      initialItems={initialListings}
      initialHasMore={initialHasMore}
      loadMore={loadMore}
      renderItem={(listing) => (
        <MarketListingCard key={listing.id} listing={listing} />
      )}
    />
  );
}
