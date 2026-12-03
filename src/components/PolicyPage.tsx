import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

type Props = {
  title: string;
  // Written out in Japanese, such as "2026年12月3日"
  updatedOn: string;
  children: ReactNode;
};

/** Frame of the terms, privacy policy and community guidelines pages */
export default function PolicyPage({ title, updatedOn, children }: Props) {
  return (
    <div className="min-h-screen bg-surface text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
      </div>

      <main className="mx-auto max-w-screen-sm px-4 py-8">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:p-8">
          <div className="mb-6 border-b border-gray-100 pb-6">
            <h1 className="text-xl leading-8 font-bold text-gray-900 md:text-2xl">
              {title}
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              最終更新日：{updatedOn}
            </p>
          </div>
          <article className="article-prose">{children}</article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
