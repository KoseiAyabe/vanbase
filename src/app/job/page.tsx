import ListingPageLayout from "@/components/ListingPageLayout";
import JobListingsFeed from "@/components/JobListingsFeed";
import { LISTING_PAGE_SIZE } from "@/config/posts";
import { countListings, parseListingSearchParams } from "@/lib/posts";
import { fetchJobListings } from "@/lib/job";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "仕事 | VanBase",
  description: "VanBaseでバンクーバーの最新仕事情報をチェック",
  openGraph: {
    title: "仕事 | VanBase",
    description: "VanBaseでバンクーバーの最新仕事情報をチェック",
    images: ["/images/vanbase-logo-sample3.png"],
  },
};

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function JobPage({ searchParams }: Props) {
  const filters = parseListingSearchParams(await searchParams);
  const [listings, total] = await Promise.all([
    fetchJobListings({ ...filters, limit: LISTING_PAGE_SIZE }).catch(
      (error: unknown) => {
        console.error("Failed to fetch job listings:", error);
        return null;
      },
    ),
    // The count is optional; the list still shows without it
    countListings("job", filters).catch(() => undefined),
  ]);

  return (
    <ListingPageLayout category="job">
      {listings ? (
        // A new key starts the feed over when the filters change
        <JobListingsFeed
          key={JSON.stringify(filters)}
          initialListings={listings}
          filters={filters}
          total={total}
        />
      ) : null}
    </ListingPageLayout>
  );
}
