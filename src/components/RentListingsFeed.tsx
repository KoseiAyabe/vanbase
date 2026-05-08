"use client";
import { useCallback } from "react";
import InfiniteScrollFeed from "@/components/InfiniteScrollFeed";
import RentListingCard from "@/components/RentListingCard";
import { fetchRentListings } from "@/lib/rent";
import type { RentSummary } from "@/lib/rent";

export const PAGE_SIZE = 20;

type Props = {
  initialListings: RentSummary[];
  initialHasMore: boolean;
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
  sort?: string;
  openOnly?: boolean;
};

export default function RentListingsFeed({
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
      const items = await fetchRentListings({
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
        <RentListingCard key={listing.id} listing={listing} />
      )}
    />
  );
}
