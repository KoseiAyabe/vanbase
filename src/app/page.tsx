import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
import FilterChipsRent from "@/components/FilterChipsRent";
import Footer from "@/components/Footer";
import FloatingActionButton from "@/components/FloatingActionButton";
import RentListingCard from "@/components/RentListingCard";
import { fetchRentListings } from "@/lib/rent";
import type { RentSummary } from "@/lib/rent";

export const revalidate = 60;

type HomeProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;
  const keyword = typeof params.q === "string" ? params.q : undefined;
  const sort = typeof params.sort === "string" ? params.sort : undefined;

  let rentListings: RentSummary[] = [];
  let loadError: string | null = null;

  try {
    rentListings = await fetchRentListings({ minPrice, maxPrice, keyword, sort });
  } catch (error) {
    console.error("Failed to fetch rent listings:", error);
    loadError = "賃貸投稿の取得に失敗しました。時間をおいて再度お試しください。";
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>

      <SearchBar />
      <FilterChipsRent />

      <main className="mx-auto flex max-w-screen-sm flex-col pb-28">
        {loadError ? (
          <div className="px-5 py-12 text-center text-sm text-red-600">
            {loadError}
          </div>
        ) : rentListings.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-gray-500">
            現在表示できる賃貸投稿がありません。
          </div>
        ) : (
          rentListings.map((listing) => (
            <RentListingCard key={listing.id} listing={listing} />
          ))
        )}
      </main>

      <Footer />
      <FloatingActionButton />
    </div>
  );
}
