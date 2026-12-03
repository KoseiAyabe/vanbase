import { CalendarClock, CircleDollarSign, MapPin, User } from "lucide-react";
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
} from "@/components/PostDetail";
import PostedBy from "@/components/PostedBy";
import { formatDateTime } from "@/lib/formatters";
import { fetchMarketDetail } from "@/lib/market";
import { postMetadata } from "@/lib/metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const market = await fetchMarketDetail(slug).catch(() => null);
  return market ? postMetadata(market, "market") : {};
}

export default async function MarketDetailPage({ params }: Props) {
  const { slug } = await params;
  const market = await fetchMarketDetail(slug).catch((error: unknown) => {
    console.error("Failed to fetch market detail:", error);
    return null;
  });
  if (!market) notFound();

  const details = market.marketDetails;

  return (
    <PostDetailFrame
      heading="売買：詳細ページ"
      backHref="/market"
      images={market.galleryImages}
      title={market.title}
      status={market.status}
      category="market"
    >
      <DetailSection>
        <h1 className="text-2xl leading-8 font-semibold text-gray-900">
          {market.title}
        </h1>

        <SummaryList>
          <SummaryRow icon={CircleDollarSign} label="金額" emphasis>
            {market.priceLabel}
          </SummaryRow>
          <SummaryRow icon={MapPin} label="エリア">
            {market.area}
          </SummaryRow>
          <SummaryRow icon={CalendarClock} label="投稿日">
            {formatDateTime(market.postedAt)}
          </SummaryRow>
          <SummaryRow icon={User} label="投稿者">
            <PostedBy postedBy={market.postedBy} />
          </SummaryRow>
        </SummaryList>

        <PostActions
          postId={market.id}
          slug={market.slug}
          category="market"
          title={market.title}
          area={market.area}
        />

        <DetailList heading="商品詳細">
          <DetailRow label="商品の状態">{details.condition}</DetailRow>
          <DetailRow label="受け渡し方法">{details.handoffMethod}</DetailRow>
          {details.extraNote && (
            <DetailRow label="その他">{details.extraNote}</DetailRow>
          )}
        </DetailList>

        <PostDescription text={market.description} />
      </DetailSection>

      <ContactSection
        title={market.title}
        contact={market.contact}
        status={market.status}
      />
    </PostDetailFrame>
  );
}
