import type { Metadata } from "next";
import MarketPostForm from "@/components/MarketPostForm";

export const metadata: Metadata = {
  title: "売買を投稿 | VanBase",
};

export default function MarketNewPostPage() {
  return <MarketPostForm />;
}
