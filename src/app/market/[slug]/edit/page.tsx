import MarketPostForm from "@/components/MarketPostForm";

type Props = { params: Promise<{ slug: string }> };

export default async function MarketEditPage({ params }: Props) {
  const { slug } = await params;
  return <MarketPostForm slug={slug} />;
}
