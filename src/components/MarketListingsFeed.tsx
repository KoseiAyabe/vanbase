"use client";

import InfiniteScrollFeed from "@/components/InfiniteScrollFeed";
import MarketListingCard from "@/components/MarketListingCard";
import { LISTING_PAGE_SIZE } from "@/config/posts";
import { fetchMarketListings, type MarketSummary } from "@/lib/market";
import type { ListingOptions } from "@/lib/posts";

type Props = {
  initialListings: MarketSummary[];
  filters: ListingOptions;
  // Number of matching posts, when the count could be loaded
  total?: number;
};

// The first page comes from the server; later pages load in the browser as the user scrolls
export default function MarketListingsFeed({
  initialListings,
  filters,
  total,
}: Props) {
  const loadMore = async (offset: number) => {
    const items = await fetchMarketListings({
      ...filters,
      limit: LISTING_PAGE_SIZE,
      offset,
    });
    return { items, hasMore: items.length === LISTING_PAGE_SIZE };
  };

  return (
    <InfiniteScrollFeed
      initialItems={initialListings}
      initialHasMore={initialListings.length === LISTING_PAGE_SIZE}
      loadMore={loadMore}
      total={total}
      renderItem={(listing) => (
        <MarketListingCard
          key={listing.id}
          listing={listing}
          eager={listing.id === initialListings[0]?.id}
        />
      )}
    />
  );
}
