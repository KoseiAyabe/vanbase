import type { Metadata } from "next";
import RentPostForm from "@/components/RentPostForm";

export const metadata: Metadata = {
  title: "賃貸を投稿 | VanBase",
};

export default function RentNewPostPage() {
  return <RentPostForm />;
}
