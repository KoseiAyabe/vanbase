import PageLoading from "@/components/PageLoading";

// Shown at once while a page loads its data. The response starts streaming with this,
// so the 404 page of a missing post is sent with status 200 (Next.js adds noindex to it).
export default function Loading() {
  return <PageLoading />;
}
