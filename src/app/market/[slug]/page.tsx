import ExpandableText from "@/components/ExpandableText";
import Footer from "@/components/Footer";
import ShareButton from "@/components/ShareButton";
import { fetchMarketDetail } from "@/lib/market";
import {
  ArrowLeft,
  CalendarClock,
  Heart,
  Mail,
  MapPin,
  CircleDollarSign,
  User,
  Phone,
  Share2,
  MailWarning,
  Flag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

type MarketDetailPageProps = {
  params: Promise<{ slug: string }>;
};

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

  const contactTextSize =
    contactMethods.length <= 2 ? "text-sm" : "text-xs";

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
          <p className="text-base font-semibold text-gray-900">売買：詳細ページ</p>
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
        <section className="relative bg-white">
          <div className="relative aspect-[4/3] w-full">
            <Image
              src={marketDetail.galleryImages[0]}
              alt={`${marketDetail.title}の写真`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 600px"
              priority
            />

            <div className="absolute right-3 top-3 rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">
              1/{marketDetail.galleryImages.length}
            </div>
          </div>
          <div className="flex items-center justify-center gap-1 py-3">
            {marketDetail.galleryImages.map((_, index) => (
              <span
                key={index}
                className={`h-2.5 w-2.5 rounded-full ${
                  index === 0 ? "bg-[var(--accent-strong)]" : "bg-gray-200"
                }`}
              />
            ))}
          </div>
        </section>

        <section className="mt-3 space-y-5 bg-white px-5 py-6 shadow-sm ring-1 ring-gray-100">
          <h1 className="text-2xl font-semibold leading-8 text-gray-900">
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
              <span className="font-semibold text-gray-900">Kosei</span>
            </div>
          </dl>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)] hover:text-[var(--accent-strong)]"
            >
              <Heart className="h-4 w-4" />
              保存
            </button>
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
              <span className="font-semibold leading-6">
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

        <section className="mt-3 space-y-5 bg-white px-5 py-6 shadow-sm ring-1 ring-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">お問い合わせ先</h3>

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
      </main>

      <Footer />
    </div>
  );
}