import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
import FilterChipsMarket from "@/components/FilterChipsMarket";
import Footer from "@/components/Footer";
import FloatingActionButton from "@/components/FloatingActionButton";
import MarketListingCard from "@/components/MarketListingCard";
import { fetchMarketListings } from "@/lib/market";
import type { MarketSummary } from "@/lib/market";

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

  let marketListings: MarketSummary[] = [];
  let loadError: string | null = null;

  try {
    marketListings = await fetchMarketListings({ minPrice, maxPrice, keyword, sort });
  } catch (error) {
    console.error("Failed to fetch market listings:", error);
    loadError = "売買投稿の取得に失敗しました。時間をおいて再度お試しください。";
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <SearchBar />
      <FilterChipsMarket />

      <main className="mx-auto flex max-w-screen-sm flex-col pb-28">
        {loadError ? (
          <div className="px-5 py-12 text-center text-sm text-red-600">
            {loadError}
          </div>
        ) : marketListings.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-gray-500">
            現在表示できる売買投稿がありません。
          </div>
        ) : (
          marketListings.map((listing) => (
            <MarketListingCard key={listing.id} listing={listing} />
          ))
        )}
      </main>
      <Footer />
      <FloatingActionButton />
    </div>
  );
};

export default MarketPage;
