import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
import FilterChips from "@/components/FilterChips";
import FilterSidebar from "@/components/FilterSidebar";
import Footer from "@/components/Footer";
import FloatingActionButton from "@/components/FloatingActionButton";
import JobListingsFeed from "@/components/JobListingsFeed";
import { LISTING_PAGE_SIZE } from "@/config/posts";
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

export const revalidate = 60;

type JobPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const JobPage = async ({ searchParams }: JobPageProps) => {
  const params = await searchParams;
  const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;
  const keyword = typeof params.q === "string" ? params.q : undefined;
  const sort = typeof params.sort === "string" ? params.sort : undefined;
  const openOnly = params.openOnly === "true";

  const jobListings = await fetchJobListings({
    minPrice,
    maxPrice,
    keyword,
    sort,
    limit: LISTING_PAGE_SIZE,
    openOnly,
  }).catch((error: unknown) => {
    console.error("Failed to fetch job listings:", error);
    return null;
  });

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <div className="lg:mx-auto lg:grid lg:max-w-screen-xl lg:grid-cols-[280px_1fr] lg:gap-x-8 lg:px-8 lg:pt-6">
        <aside className="lg:sticky lg:top-[104px] lg:self-start">
          <SearchBar />
          <div className="lg:hidden">
            <FilterChips category="job" />
          </div>
          <div className="hidden lg:block">
            <FilterSidebar category="job" />
          </div>
        </aside>

        <main className="mx-auto flex max-w-screen-sm flex-col pb-28 lg:mx-0">
          {jobListings === null ? (
            <div className="px-5 py-12 text-center text-sm text-red-600">
              投稿の取得に失敗しました。時間をおいて再度お試しください。
            </div>
          ) : (
            <JobListingsFeed
              key={`${minPrice}-${maxPrice}-${keyword}-${sort}-${openOnly}`}
              initialListings={jobListings}
              initialHasMore={jobListings.length === LISTING_PAGE_SIZE}
              minPrice={minPrice}
              maxPrice={maxPrice}
              keyword={keyword}
              sort={sort}
              openOnly={openOnly}
            />
          )}
        </main>
      </div>
      <Footer />
      <FloatingActionButton />
    </div>
  );
};

export default JobPage;
