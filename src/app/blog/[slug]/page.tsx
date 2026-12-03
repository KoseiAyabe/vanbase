import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getAllPublishedPosts, getPostBySlug } from "@/lib/blog";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = getAllPublishedPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  return {
    title: `${post.frontmatter.title} | VanBase`,
    description: post.frontmatter.description,
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const { frontmatter, content } = post;

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4 py-3">
          <Link
            href="/blog"
            className="flex items-center gap-2 text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="記事一覧に戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">記事</p>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-screen-sm px-6 py-8">
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
          {frontmatter.image && (
            <div className="relative aspect-[2/1] w-full">
              <Image
                src={frontmatter.image}
                alt={frontmatter.title}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 600px"
                loading="eager"
              />
            </div>
          )}
          <div className="p-6 md:p-8">
            <div className="mb-6 border-b border-gray-100 pb-6">
              <h1 className="text-xl leading-8 font-bold text-gray-900 md:text-2xl">
                {frontmatter.title}
              </h1>
              <time
                dateTime={frontmatter.publishedAt}
                className="mt-2 block text-sm text-gray-500"
              >
                {frontmatter.publishedAt}
                {frontmatter.updatedAt && ` （更新: ${frontmatter.updatedAt}）`}
              </time>
            </div>

            <article className="blog-prose">
              <MDXRemote source={content} />
            </article>
          </div>
        </div>
      </main>
    </div>
  );
}
