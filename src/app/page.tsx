import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
import FilterChips from "@/components/FilterChips";
import Footer from "@/components/Footer";
import FloatingActionButton from "@/components/FloatingActionButton";
import ListingCard from "@/components/ListingCard";
import { rentListings } from "@/lib/mock/rentListings";

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>

      <SearchBar />
      <FilterChips />

      <main className="mx-auto flex max-w-screen-sm flex-col pb-28">
        {rentListings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </main>

      <Footer />
      <FloatingActionButton />
    </div>
  );
}
