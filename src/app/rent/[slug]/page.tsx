import SavePostButton from "@/components/SavePostButton";
import Footer from "@/components/Footer";
import ExpandableText from "@/components/ExpandableText";
import PostImageCarousel from "@/components/PostImageCarousel";
import ShareButton from "@/components/ShareButton";
import { fetchRentDetail } from "@/lib/rent";
import { getPostImageUrl } from "@/lib/postImages";
import {
  ArrowLeft,
  CalendarClock,
  Mail,
  MapPin,
  CircleDollarSign,
  BadgeDollarSign,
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

type RentDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: RentDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const detail = await fetchRentDetail(slug);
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

export default async function RentDetailPage({ params }: RentDetailPageProps) {
  const { slug } = await params;
  let rentDetail: Awaited<ReturnType<typeof fetchRentDetail>>;

  try {
    rentDetail = await fetchRentDetail(slug);
  } catch (error) {
    console.error("Failed to fetch rent detail:", error);
    rentDetail = null;
  }

  if (!rentDetail) {
    notFound();
  }
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: rentDetail.currency,
      maximumFractionDigits: 0,
    }).format(value);

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // 0-indexedなので+1
    const day = date.getDate();
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours ? hours : 12; // 0時は12時として表示
    const minutesStr = minutes < 10 ? `0${minutes}` : minutes.toString();

    return `${year}/${month}/${day} ${hours}:${minutesStr} ${ampm}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // 0-indexedなので+1
    const day = date.getDate();

    return `${year}/${month}/${day}`;
  };

  const priceLabel = formatCurrency(rentDetail.priceMonthly);
  const depositLabel =
    rentDetail.rentDetails.deposit != null
      ? formatCurrency(rentDetail.rentDetails.deposit)
      : "未設定";
  const formattedPostedAt = formatDateTime(rentDetail.postedAt);

  const inquirySubject = `「${rentDetail.title}」についてのお問い合わせ`;

  const contactMethods: {
    label: string;
    icon: ReactNode;
    value: string;
    href: string;
  }[] = [
    ...(rentDetail.contact.email
      ? [
          {
            label: "メールで問い合わせる",
            icon: <Mail className="h-5 w-5" aria-hidden />,
            value: rentDetail.contact.email,
            href: `mailto:${rentDetail.contact.email}?subject=${encodeURIComponent(inquirySubject)}`,
          },
        ]
      : []),
    ...(rentDetail.contact.phone
      ? [
          {
            label: "SMSで問い合わせる",
            icon: <Phone className="h-5 w-5" aria-hidden />,
            value: rentDetail.contact.phone,
            href: `sms:${rentDetail.contact.phone}?body=${encodeURIComponent(inquirySubject)}`,
          },
        ]
      : []),
    ...(rentDetail.contact.lineId
      ? [
          {
            label: "LINEで問い合わせる",
            icon: <Share2 className="h-5 w-5" aria-hidden />,
            value: rentDetail.contact.lineId,
            href: `line://ti/p/${rentDetail.contact.lineId}`,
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
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="一覧に戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">
            賃貸：詳細ページ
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
            images={rentDetail.galleryImages}
            altText={rentDetail.title}
          />
          {rentDetail.status === "closed" && (
            <span className="absolute top-3 left-3 rounded-full bg-slate-500/80 px-4 py-1.5 text-sm font-semibold text-white">
              募集終了
            </span>
          )}
          {rentDetail.status === "open" && (
            <span className="absolute top-3 left-3 rounded-full bg-red-500/80 px-4 py-1.5 text-sm font-semibold text-white">
              募集中
            </span>
          )}
        </div>

        <section className="mt-3 space-y-5 bg-white px-5 py-6 shadow-sm ring-1 ring-gray-100">
          <h1 className="text-2xl leading-8 font-semibold text-gray-900">
            {rentDetail.title}
          </h1>

          <dl className="space-y-3 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">エリア</span>
              <div className="flex items-center gap-2 font-semibold">
                <span>{rentDetail.area}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CircleDollarSign className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">家賃</span>
              <span className="text-lg font-bold text-[var(--accent-strong)]">
                {priceLabel}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <BadgeDollarSign className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">デポジット</span>
              <span className="font-semibold text-gray-900">
                {depositLabel}
              </span>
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
                {rentDetail.postedByAvatarUrl ? (
                  <Image
                    src={getPostImageUrl(rentDetail.postedByAvatarUrl)}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4 text-gray-400" />
                )}
                {rentDetail.postedBy}
              </span>
            </div>
          </dl>

          <div className="grid grid-cols-2 gap-3">
            <SavePostButton postId={rentDetail.id} />
            <ShareButton
              slug={slug}
              path="rent"
              title={rentDetail.title}
              area={rentDetail.area}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)] hover:text-[var(--accent-strong)]"
            />
          </div>

          <div className="space-y-1">
            <p className="text-lg font-semibold text-gray-900">物件詳細</p>
          </div>

          <dl className="space-y-4 text-sm text-gray-800">
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">部屋の種類</span>
              <span className="font-semibold">
                {rentDetail.rentDetails.roomType}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">エリア</span>
              <span className="font-semibold">{rentDetail.area}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">住所</span>
              <span className="leading-6 font-semibold">
                {rentDetail.rentDetails.address}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">アクセス</span>
              <span className="leading-6 font-semibold">
                {rentDetail.rentDetails.access}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">最短入居日</span>
              <span className="font-semibold">
                {rentDetail.rentDetails.earliestMoveIn === "要確認"
                  ? "要確認"
                  : formatDate(rentDetail.rentDetails.earliestMoveIn)}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-gray-500">入居条件</span>
              <div className="flex flex-wrap gap-2">
                {rentDetail.rentDetails.moveInConditions.length === 0 ? (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-800">
                    指定なし
                  </span>
                ) : (
                  rentDetail.rentDetails.moveInConditions.map((condition) => (
                    <span
                      key={condition}
                      className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-800"
                    >
                      {condition}
                    </span>
                  ))
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-gray-500">設備</span>
              <div className="flex flex-wrap gap-2">
                {rentDetail.rentDetails.amenities.length === 0 ? (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-800">
                    未登録
                  </span>
                ) : (
                  rentDetail.rentDetails.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-strong)]"
                    >
                      {amenity}
                    </span>
                  ))
                )}
              </div>
            </div>
          </dl>

          <h2 className="text-lg font-semibold text-gray-900">詳細説明</h2>
          <ExpandableText
            text={rentDetail.description}
            maxLength={100}
            showToggle={true}
          />
        </section>

        {rentDetail.status !== "closed" && (
          <section className="mt-3 space-y-5 bg-white px-5 py-6 shadow-sm ring-1 ring-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              お問い合わせ先
            </h3>

            {contactMethods.length === 0 ? (
              <p className="text-sm text-gray-600">
                連絡先の情報がありません。投稿者に直接お問い合わせください。
              </p>
            ) : (
              <div className={`grid gap-3 ${contactGridCols}`}>
                {contactMethods.map((method) => (
                  <a
                    key={method.value}
                    href={method.href}
                    className={`flex items-center justify-center gap-2 rounded-xl border border-[var(--accent-strong)] bg-[var(--accent-strong)] px-4 py-3 ${contactTextSize} font-semibold text-white shadow-sm transition hover:brightness-95`}
                    rel="noopener noreferrer"
                  >
                    {method.icon}
                    {method.label}
                  </a>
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
