import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
import FilterChipsJob from "@/components/FilterChipsJob";
import Footer from "@/components/Footer";
import FloatingActionButton from "@/components/FloatingActionButton";
import JobListingCard from "@/components/JobListingCard";
import { jobListings } from "@/lib/mock/jobListings";

const JobPage = () => {
  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <SearchBar />
      <FilterChipsJob />

      <main className="mx-auto flex max-w-screen-sm flex-col pb-28">
        {jobListings.map((listing) => (
          <JobListingCard key={listing.id} listing={listing} />
        ))}
      </main>
      <Footer />
      <FloatingActionButton />
    </div>
  );
};

export default JobPage;
