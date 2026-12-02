import JobPostForm from "@/components/JobPostForm";

type Props = { params: Promise<{ slug: string }> };

export default async function JobEditPage({ params }: Props) {
  const { slug } = await params;
  return <JobPostForm slug={slug} />;
}
