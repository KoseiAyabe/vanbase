import type { Metadata } from "next";
import JobPostForm from "@/components/JobPostForm";

export const metadata: Metadata = {
  title: "仕事の投稿を編集 | VanBase",
};

type Props = { params: Promise<{ slug: string }> };

export default async function JobEditPage({ params }: Props) {
  const { slug } = await params;
  return <JobPostForm slug={slug} />;
}
