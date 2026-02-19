import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
import FilterChipsJob from "@/components/FilterChipsJob";
import Footer from "@/components/Footer";
import FloatingActionButton from "@/components/FloatingActionButton";
import JobListingCard from "@/components/JobListingCard";
import { fetchJobListings } from "@/lib/job";
import type { JobSummary } from "@/lib/job";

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

  let jobListings: JobSummary[] = [];
  let loadError: string | null = null;

  try {
    jobListings = await fetchJobListings({ minPrice, maxPrice, keyword, sort });
  } catch (error) {
    console.error("Failed to fetch job listings:", error);
    loadError = "仕事投稿の取得に失敗しました。時間をおいて再度お試しください。";
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <SearchBar />
      <FilterChipsJob />

      <main className="mx-auto flex max-w-screen-sm flex-col pb-28">
        {loadError ? (
          <div className="px-5 py-12 text-center text-sm text-red-600">
            {loadError}
          </div>
        ) : jobListings.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-gray-500">
            現在表示できる仕事投稿がありません。
          </div>
        ) : (
          jobListings.map((listing) => (
            <JobListingCard key={listing.id} listing={listing} />
          ))
        )}
      </main>
      <Footer />
      <FloatingActionButton />
    </div>
  );
};

export default JobPage;
