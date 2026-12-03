import {
  BadgeDollarSign,
  CalendarClock,
  CircleDollarSign,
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
  formatCurrency,
  formatDateTime,
} from "@/lib/formatters";
import { postMetadata } from "@/lib/metadata";
import { fetchRentDetail } from "@/lib/rent";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const rent = await fetchRentDetail(slug).catch(() => null);
  return rent ? postMetadata(rent, "rent") : {};
}

export default async function RentDetailPage({ params }: Props) {
  const { slug } = await params;
  const rent = await fetchRentDetail(slug).catch((error: unknown) => {
    console.error("Failed to fetch rent detail:", error);
    return null;
  });
  if (!rent) notFound();

  const details = rent.rentDetails;

  return (
    <PostDetailFrame
      heading="賃貸：詳細ページ"
      backHref="/"
      images={rent.galleryImages}
      title={rent.title}
      status={rent.status}
      category="rent"
    >
      <DetailSection>
        <h1 className="text-2xl leading-8 font-semibold text-gray-900">
          {rent.title}
        </h1>

        <SummaryList>
          <SummaryRow icon={MapPin} label="エリア">
            {rent.area}
          </SummaryRow>
          <SummaryRow icon={CircleDollarSign} label="家賃" emphasis>
            {formatCurrency(rent.priceMonthly)}
          </SummaryRow>
          <SummaryRow icon={BadgeDollarSign} label="デポジット">
            {details.deposit != null
              ? formatCurrency(details.deposit)
              : "未設定"}
          </SummaryRow>
          <SummaryRow icon={CalendarClock} label="投稿日">
            {formatDateTime(rent.postedAt)}
          </SummaryRow>
          <SummaryRow icon={User} label="投稿者">
            <PostedBy postedBy={rent.postedBy} />
          </SummaryRow>
        </SummaryList>

        <PostActions
          postId={rent.id}
          slug={rent.slug}
          category="rent"
          title={rent.title}
          area={rent.area}
        />

        <DetailList heading="物件詳細">
          <DetailRow label="部屋の種類">{details.roomType}</DetailRow>
          <DetailRow label="エリア">{rent.area}</DetailRow>
          <DetailRow label="住所">{details.address}</DetailRow>
          <DetailRow label="アクセス">{details.access}</DetailRow>
          <DetailRow label="最短入居日">
            {formatCalendarDate(details.earliestMoveIn)}
          </DetailRow>
          <DetailRow label="入居条件">
            <TagList items={details.moveInConditions} emptyLabel="指定なし" />
          </DetailRow>
          <DetailRow label="設備">
            <TagList items={details.amenities} emptyLabel="未登録" accent />
          </DetailRow>
        </DetailList>

        <PostDescription text={rent.description} />
      </DetailSection>

      <ContactSection
        title={rent.title}
        contact={rent.contact}
        status={rent.status}
      />
    </PostDetailFrame>
  );
}
