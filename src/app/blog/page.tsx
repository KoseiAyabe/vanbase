import Link from "next/link";
import Image from "next/image";
import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import { getAllPublishedPosts } from "@/lib/blog";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "記事 | VanBase",
  description: "バンクーバー生活に役立つ情報をまとめた記事一覧",
};

export default function BlogListPage() {
  const posts = getAllPublishedPosts();

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>

      <main className="mx-auto max-w-screen-sm px-5 py-8">
        {posts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-gray-500">
              記事はまだありません。
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition hover:shadow-md"
              >
                {post.frontmatter.image && (
                  <div className="relative aspect-[2/1] w-full">
                    <Image
                      src={post.frontmatter.image}
                      alt={post.frontmatter.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 600px"
                    />
                  </div>
                )}
                <div className="p-5">
                  <h2 className="text-base font-semibold leading-7 text-gray-900">
                    {post.frontmatter.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-gray-600 line-clamp-2">
                    {post.frontmatter.description}
                  </p>
                  <time
                    dateTime={post.frontmatter.publishedAt}
                    className="mt-3 block text-xs text-gray-400"
                  >
                    {post.frontmatter.publishedAt}
                  </time>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
