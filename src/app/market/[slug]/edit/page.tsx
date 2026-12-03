import type { Metadata } from "next";
import MarketPostForm from "@/components/MarketPostForm";

export const metadata: Metadata = {
  title: "売買の投稿を編集 | VanBase",
};

type Props = { params: Promise<{ slug: string }> };

export default async function MarketEditPage({ params }: Props) {
  const { slug } = await params;
  return <MarketPostForm slug={slug} />;
}
