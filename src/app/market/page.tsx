import ListingPageLayout from "@/components/ListingPageLayout";
import MarketListingsFeed from "@/components/MarketListingsFeed";
import { LISTING_PAGE_SIZE } from "@/config/posts";
import { countListings, parseListingSearchParams } from "@/lib/posts";
import { fetchMarketListings } from "@/lib/market";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "売買 | VanBase",
  description: "VanBaseでバンクーバーの最新売買情報をチェック",
  openGraph: {
    title: "売買 | VanBase",
    description: "VanBaseでバンクーバーの最新売買情報をチェック",
    images: ["/images/vanbase-logo-sample3.png"],
  },
};

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function MarketPage({ searchParams }: Props) {
  const filters = parseListingSearchParams(await searchParams);
  const [listings, total] = await Promise.all([
    fetchMarketListings({ ...filters, limit: LISTING_PAGE_SIZE }).catch(
      (error: unknown) => {
        console.error("Failed to fetch market listings:", error);
        return null;
      },
    ),
    // The count is optional; the list still shows without it
    countListings("market", filters).catch(() => undefined),
  ]);

  return (
    <ListingPageLayout category="market">
      {listings ? (
        // A new key starts the feed over when the filters change
        <MarketListingsFeed
          key={JSON.stringify(filters)}
          initialListings={listings}
          filters={filters}
          total={total}
        />
      ) : null}
    </ListingPageLayout>
  );
}
