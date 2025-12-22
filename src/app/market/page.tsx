import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
import FilterChipsMarket from "@/components/FilterChipsMarket";
import Footer from "@/components/Footer";
import FloatingActionButton from "@/components/FloatingActionButton";
import MarketListingCard from "@/components/MarketListingCard";
import { marketListings } from "@/lib/mock/marketListings";

const MarketPage = () => {
  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <SearchBar />
      <FilterChipsMarket />

      <main className="mx-auto flex max-w-screen-sm flex-col pb-28">
        {marketListings.map((listing) => (
          <MarketListingCard key={listing.id} listing={listing} />
        ))}
      </main>
      <Footer />
      <FloatingActionButton />
    </div>
  );
};

export default MarketPage;
