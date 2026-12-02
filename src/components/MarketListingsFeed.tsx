"use client";
import { useCallback } from "react";
import InfiniteScrollFeed from "@/components/InfiniteScrollFeed";
import MarketListingCard from "@/components/MarketListingCard";
import { fetchMarketListings } from "@/lib/market";
import { LISTING_PAGE_SIZE } from "@/config/posts";
import type { MarketSummary } from "@/lib/market";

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
        limit: LISTING_PAGE_SIZE,
        offset,
        openOnly,
      });
      return { items, hasMore: items.length === LISTING_PAGE_SIZE };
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
