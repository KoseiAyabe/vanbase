import FilterChips from "@/components/FilterChips";
import FloatingActionButton from "@/components/FloatingActionButton";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ListingCard from "@/components/ListingCard";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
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

      <main className="mx-auto flex max-w-screen-sm flex-col gap-5 px-4 pb-28 pt-4">
        {rentListings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </main>

      <Footer />
      <FloatingActionButton />
    </div>
  );
}
