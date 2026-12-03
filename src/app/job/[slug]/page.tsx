import {
  CalendarClock,
  CircleDollarSign,
  Clock4,
  MapPin,
  User,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ContactSection,
  DetailList,
  DetailRow,
  DetailSection,
  PostActions,
  PostDescription,
  PostDetailFrame,
  SummaryList,
  SummaryRow,
  TagList,
} from "@/components/PostDetail";
import PostedBy from "@/components/PostedBy";
import {
  formatCalendarDate,
  formatDateTime,
  formatWage,
} from "@/lib/formatters";
import { fetchJobDetail } from "@/lib/job";
import { postMetadata } from "@/lib/metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await fetchJobDetail(slug).catch(() => null);
  return job ? postMetadata(job, "job") : {};
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params;
  const job = await fetchJobDetail(slug).catch((error: unknown) => {
    console.error("Failed to fetch job detail:", error);
    return null;
  });
  if (!job) notFound();

  const details = job.jobDetails;

  return (
    <PostDetailFrame
      heading="仕事：詳細ページ"
      backHref="/job"
      images={job.galleryImages}
      title={job.title}
      status={job.status}
      category="job"
    >
      <DetailSection>
        <h1 className="text-2xl leading-8 font-semibold text-gray-900">
          {job.title}
        </h1>
        <p className="text-base font-medium text-gray-600">
          {details.storeName}
        </p>

        <SummaryList>
          <SummaryRow icon={MapPin} label="エリア">
            {job.area}
          </SummaryRow>
          <SummaryRow icon={CircleDollarSign} label="時給" emphasis>
            {formatWage(job.money)}
          </SummaryRow>
          <SummaryRow icon={Clock4} label="勤務時間">
            {details.workHours}
          </SummaryRow>
          <SummaryRow icon={CalendarClock} label="投稿日">
            {formatDateTime(job.postedAt)}
          </SummaryRow>
          <SummaryRow icon={User} label="投稿者">
            <PostedBy postedBy={job.postedBy} />
          </SummaryRow>
        </SummaryList>

        <PostActions
          postId={job.id}
          slug={job.slug}
          category="job"
          title={job.title}
          area={job.area}
        />

        <DetailList heading="仕事詳細">
          <DetailRow label="お店の名前">{details.storeName}</DetailRow>
          <DetailRow label="エリア">{job.area}</DetailRow>
          <DetailRow label="勤務地">{details.address}</DetailRow>
          <DetailRow label="アクセス">{details.access}</DetailRow>
          <DetailRow label="仕事開始予定日">
            {formatCalendarDate(details.startTiming)}
          </DetailRow>
          {details.requirements && (
            <DetailRow label="応募条件">{details.requirements}</DetailRow>
          )}
          {details.benefits.length > 0 && (
            <DetailRow label="待遇・福利厚生">
              <TagList items={details.benefits} emptyLabel="" accent />
            </DetailRow>
          )}
          {details.extraNote && (
            <DetailRow label="詳細情報">{details.extraNote}</DetailRow>
          )}
        </DetailList>

        <PostDescription text={job.description} />
      </DetailSection>

      <ContactSection
        title={job.title}
        contact={job.contact}
        status={job.status}
      />
    </PostDetailFrame>
  );
}
