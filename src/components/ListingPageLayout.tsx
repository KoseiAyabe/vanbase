import FilterChips from "@/components/FilterChips";
import FilterSidebar from "@/components/FilterSidebar";
import FloatingActionButton from "@/components/FloatingActionButton";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import SearchBar from "@/components/SearchBar";
import type { PostCategory } from "@/config/posts";

type Props = {
  category: PostCategory;
  // The category's feed, or null when the first page could not be loaded
  children: React.ReactNode | null;
};

// The frame of the three list pages: search and filters on the side (chips on mobile), posts in the middle
const ListingPageLayout = ({ category, children }: Props) => {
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
            <FilterChips category={category} />
          </div>
          <div className="hidden lg:block">
            <FilterSidebar category={category} />
          </div>
        </aside>

        <main className="mx-auto flex max-w-screen-sm flex-col pb-28 lg:mx-0">
          {children ?? (
            <div className="px-5 py-12 text-center text-sm text-red-600">
              投稿の取得に失敗しました。時間をおいて再度お試しください。
            </div>
          )}
        </main>
      </div>

      <Footer />
      <FloatingActionButton />
    </div>
  );
};

export default ListingPageLayout;
