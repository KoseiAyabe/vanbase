import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";

const JobPage = () => {
  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <main className="mx-auto flex max-w-screen-sm flex-col items-center justify-center gap-3 px-6 py-20 text-center">
        <p className="text-lg font-semibold text-gray-800">仕事</p>
        <p className="text-sm text-gray-500">
          近日公開予定です。賃貸タブからフィードをご覧ください。
        </p>
      </main>
    </div>
  );
};

export default JobPage;
