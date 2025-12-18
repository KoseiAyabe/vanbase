import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";

const MarketPage = () => {
  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <main className="mx-auto flex max-w-screen-sm flex-col items-center justify-center gap-3 px-6 py-20 text-center">
        <p className="text-lg font-semibold text-gray-800">売買</p>
        <p className="text-sm text-gray-500">
          マーケット版のフィードは準備中です。もう少しお待ちください。
        </p>
      </main>
    </div>
  );
};

export default MarketPage;
