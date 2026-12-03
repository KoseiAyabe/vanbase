import type { Metadata } from "next";
import RentPostForm from "@/components/RentPostForm";

export const metadata: Metadata = {
  title: "賃貸の投稿を編集 | VanBase",
};

type Props = { params: Promise<{ slug: string }> };

export default async function RentEditPage({ params }: Props) {
  const { slug } = await params;
  return <RentPostForm slug={slug} />;
}
