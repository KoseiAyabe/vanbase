import type { Metadata } from "next";
import JobPostForm from "@/components/JobPostForm";

export const metadata: Metadata = {
  title: "仕事を投稿 | VanBase",
};

export default function JobNewPostPage() {
  return <JobPostForm />;
}
