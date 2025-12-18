import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";

const MyPage = () => {
  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <main className="mx-auto flex max-w-screen-sm flex-col items-center justify-center gap-3 px-6 py-20 text-center">
        <p className="text-lg font-semibold text-gray-800">マイページ</p>
        <p className="text-sm text-gray-500">
          ログイン後のマイページは今後追加予定です。
        </p>
      </main>
    </div>
  );
};

export default MyPage;
