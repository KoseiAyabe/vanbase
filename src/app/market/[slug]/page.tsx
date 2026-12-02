import ExpandableText from "@/components/ExpandableText";
import SavePostButton from "@/components/SavePostButton";
import Footer from "@/components/Footer";
import PostImageCarousel from "@/components/PostImageCarousel";
import ShareButton from "@/components/ShareButton";
import { fetchMarketDetail } from "@/lib/market";
import { getPostImageUrl } from "@/lib/postImages";
import {
  ArrowLeft,
  CalendarClock,
  Mail,
  MapPin,
  CircleDollarSign,
  User,
  Phone,
  Share2,
  MailWarning,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { Metadata } from "next";

type MarketDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: MarketDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const detail = await fetchMarketDetail(slug);
    if (!detail) return {};
    const description =
      detail.description.length > 150
        ? detail.description.slice(0, 150) + "..."
        : detail.description;
    return {
      title: `${detail.title} | VanBase`,
      description,
      openGraph: {
        title: detail.title,
        description,
        images: [detail.galleryImages[0]],
      },
    };
  } catch {
    return {};
  }
}

export default async function MarketDetailPage({
  params,
}: MarketDetailPageProps) {
  const { slug } = await params;
  let marketDetail: Awaited<ReturnType<typeof fetchMarketDetail>>;

  try {
    marketDetail = await fetchMarketDetail(slug);
  } catch (error) {
    console.error("Failed to fetch market detail:", error);
    marketDetail = null;
  }

  if (!marketDetail) {
    notFound();
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours ? hours : 12;
    const minutesStr = minutes < 10 ? `0${minutes}` : minutes.toString();

    return `${year}/${month}/${day} ${hours}:${minutesStr} ${ampm}`;
  };

  const formattedPostedAt = formatDateTime(marketDetail.postedAt);

  const inquirySubject = `「${marketDetail.title}」についてのお問い合わせ`;

  const contactMethods: {
    label: string;
    icon: ReactNode;
    value: string;
    href: string;
  }[] = [
    ...(marketDetail.contact.email
      ? [
          {
            label: "メールで問い合わせる",
            icon: <Mail className="h-5 w-5" aria-hidden />,
            value: marketDetail.contact.email,
            href: `mailto:${marketDetail.contact.email}?subject=${encodeURIComponent(inquirySubject)}`,
          },
        ]
      : []),
    ...(marketDetail.contact.phone
      ? [
          {
            label: "SMSで問い合わせる",
            icon: <Phone className="h-5 w-5" aria-hidden />,
            value: marketDetail.contact.phone,
            href: `sms:${marketDetail.contact.phone}?body=${encodeURIComponent(inquirySubject)}`,
          },
        ]
      : []),
    ...(marketDetail.contact.lineId
      ? [
          {
            label: "LINEで問い合わせる",
            icon: <Share2 className="h-5 w-5" aria-hidden />,
            value: marketDetail.contact.lineId,
            href: `line://ti/p/${marketDetail.contact.lineId}`,
          },
        ]
      : []),
  ];

  const contactGridCols =
    contactMethods.length <= 1
      ? "grid-cols-1"
      : contactMethods.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-3";

  const contactTextSize = contactMethods.length <= 2 ? "text-sm" : "text-xs";

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-14 max-w-screen-sm items-center justify-between px-4">
          <Link
            href="/market"
            className="flex items-center gap-2 text-sm font-medium text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="一覧に戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">
            売買：詳細ページ
          </p>
          <button
            type="button"
            className="flex items-center justify-center rounded-full p-2 text-gray-500 transition hover:text-[var(--accent-strong)]"
            aria-label="投稿を通報する"
          >
            <MailWarning className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-screen-sm flex-col pb-24">
        <div className="relative">
          <PostImageCarousel
            images={marketDetail.galleryImages}
            altText={marketDetail.title}
          />
          {marketDetail.status === "closed" && (
            <span className="absolute top-3 left-3 rounded-full bg-slate-500/80 px-4 py-1.5 text-sm font-semibold text-white">
              募集終了
            </span>
          )}
          {marketDetail.status === "open" && (
            <span className="absolute top-3 left-3 rounded-full bg-red-500/80 px-4 py-1.5 text-sm font-semibold text-white">
              募集中
            </span>
          )}
        </div>

        <section className="mt-3 space-y-5 bg-white px-5 py-6 shadow-sm ring-1 ring-gray-100">
          <h1 className="text-2xl leading-8 font-semibold text-gray-900">
            {marketDetail.title}
          </h1>

          <dl className="space-y-3 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <CircleDollarSign className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">金額</span>
              <span className="text-lg font-bold text-[var(--accent-strong)]">
                {marketDetail.priceLabel}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">エリア</span>
              <div className="flex items-center gap-2 font-semibold">
                <span>{marketDetail.area}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">投稿日</span>
              <div className="flex items-center gap-2 font-semibold">
                <span>{formattedPostedAt}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">投稿者</span>
              <span className="flex items-center gap-1 font-semibold text-gray-900">
                {marketDetail.postedByAvatarUrl ? (
                  <Image
                    src={getPostImageUrl(marketDetail.postedByAvatarUrl)}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4 text-gray-400" />
                )}
                {marketDetail.postedBy || "不明"}
              </span>
            </div>
          </dl>

          <div className="grid grid-cols-2 gap-3">
            <SavePostButton postId={marketDetail.id} />
            <ShareButton
              slug={slug}
              path="market"
              title={marketDetail.title}
              area={marketDetail.area}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)] hover:text-[var(--accent-strong)]"
            />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-semibold text-gray-900">商品詳細</p>
          </div>

          <dl className="space-y-4 text-sm text-gray-800">
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">商品の状態</span>
              <span className="font-semibold">
                {marketDetail.marketDetails.condition}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">受け渡し方法</span>
              <span className="leading-6 font-semibold">
                {marketDetail.marketDetails.handoffMethod}
              </span>
            </div>
          </dl>
          <h2 className="text-lg font-semibold text-gray-900">詳細説明</h2>
          <ExpandableText
            text={marketDetail.description}
            maxLength={100}
            showToggle={true}
          />
        </section>

        {marketDetail.status !== "closed" && (
          <section className="mt-3 space-y-5 bg-white px-5 py-6 shadow-sm ring-1 ring-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              お問い合わせ先
            </h3>

            {contactMethods.length === 0 ? (
              <p className="text-sm text-gray-500">
                現在表示できる連絡先がありません。
              </p>
            ) : (
              <div className={`grid gap-3 ${contactGridCols}`}>
                {contactMethods.map((method) => (
                  <Link
                    key={method.label}
                    href={method.href}
                    className={`flex items-center justify-center gap-2 rounded-xl border border-[var(--accent-strong)] bg-[var(--accent-strong)] px-4 py-3 font-semibold text-white shadow-sm transition hover:brightness-95 ${contactTextSize}`}
                  >
                    {method.icon}
                    {method.label}
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
