import ListingPageLayout from "@/components/ListingPageLayout";
import RentListingsFeed from "@/components/RentListingsFeed";
import { LISTING_PAGE_SIZE } from "@/config/posts";
import { countListings, parseListingSearchParams } from "@/lib/posts";
import { fetchRentListings } from "@/lib/rent";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "賃貸",
  description: "VanBaseでバンクーバーの最新賃貸情報をチェック",
});

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function Home({ searchParams }: Props) {
  const filters = parseListingSearchParams(await searchParams);
  const [listings, total] = await Promise.all([
    fetchRentListings({ ...filters, limit: LISTING_PAGE_SIZE }).catch(
      (error: unknown) => {
        console.error("Failed to fetch rent listings:", error);
        return null;
      },
    ),
    // The count is optional; the list still shows without it
    countListings("rent", filters).catch(() => undefined),
  ]);

  return (
    <ListingPageLayout category="rent">
      {listings ? (
        // A new key starts the feed over when the filters change
        <RentListingsFeed
          key={JSON.stringify(filters)}
          initialListings={listings}
          filters={filters}
          total={total}
        />
      ) : null}
    </ListingPageLayout>
  );
}
