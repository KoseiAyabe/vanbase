import RentPostForm from "@/components/RentPostForm";

type Props = { params: Promise<{ slug: string }> };

export default async function RentEditPage({ params }: Props) {
  const { slug } = await params;
  return <RentPostForm slug={slug} />;
}
