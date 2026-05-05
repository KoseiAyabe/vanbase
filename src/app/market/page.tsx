import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
import FilterChipsMarket from "@/components/FilterChipsMarket";
import Footer from "@/components/Footer";
import FloatingActionButton from "@/components/FloatingActionButton";
import MarketListingsFeed, { PAGE_SIZE } from "@/components/MarketListingsFeed";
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

export const revalidate = 60;

type MarketPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const MarketPage = async ({ searchParams }: MarketPageProps) => {
  const params = await searchParams;
  const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;
  const keyword = typeof params.q === "string" ? params.q : undefined;
  const sort = typeof params.sort === "string" ? params.sort : undefined;

  const marketListings = await fetchMarketListings({
    minPrice,
    maxPrice,
    keyword,
    sort,
    limit: PAGE_SIZE,
  }).catch((error: unknown) => {
    console.error("Failed to fetch market listings:", error);
    return null;
  });

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <SearchBar />
      <FilterChipsMarket />

      <main className="mx-auto flex max-w-screen-sm flex-col pb-28">
        {marketListings === null ? (
          <div className="px-5 py-12 text-center text-sm text-red-600">
            投稿の取得に失敗しました。時間をおいて再度お試しください。
          </div>
        ) : (
          <MarketListingsFeed
            key={`${minPrice}-${maxPrice}-${keyword}-${sort}`}
            initialListings={marketListings}
            initialHasMore={marketListings.length === PAGE_SIZE}
            minPrice={minPrice}
            maxPrice={maxPrice}
            keyword={keyword}
            sort={sort}
          />
        )}
      </main>
      <Footer />
      <FloatingActionButton />
    </div>
  );
};

export default MarketPage;
