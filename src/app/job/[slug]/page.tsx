import ExpandableText from "@/components/ExpandableText";
import Footer from "@/components/Footer";
import ShareButton from "@/components/ShareButton";
import { fetchJobDetail } from "@/lib/job";
import {
  ArrowLeft,
  CalendarClock,
  Heart,
  Mail,
  MapPin,
  CircleDollarSign,
  Clock4,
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

type JobDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { slug } = await params;
  let jobDetail: Awaited<ReturnType<typeof fetchJobDetail>>;

  try {
    jobDetail = await fetchJobDetail(slug);
  } catch (error) {
    console.error("Failed to fetch job detail:", error);
    jobDetail = null;
  }

  if (!jobDetail) {
    notFound();
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: jobDetail.currency,
      maximumFractionDigits: 0,
    }).format(value);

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

  const hourlyRateLabel = formatCurrency(jobDetail.money);
  const formattedPostedAt = formatDateTime(jobDetail.postedAt);

  const inquirySubject = `「${jobDetail.title}」についてのお問い合わせ`;

  const contactMethods: {
    label: string;
    icon: ReactNode;
    value: string;
    href: string;
  }[] = [
    ...(jobDetail.contact.email
      ? [
          {
            label: "メールで問い合わせる",
            icon: <Mail className="h-5 w-5" aria-hidden />,
            value: jobDetail.contact.email,
            href: `mailto:${jobDetail.contact.email}?subject=${encodeURIComponent(inquirySubject)}`,
          },
        ]
      : []),
    ...(jobDetail.contact.phone
      ? [
          {
            label: "SMSで問い合わせる",
            icon: <Phone className="h-5 w-5" aria-hidden />,
            value: jobDetail.contact.phone,
            href: `sms:${jobDetail.contact.phone}?body=${encodeURIComponent(inquirySubject)}`,
          },
        ]
      : []),
    ...(jobDetail.contact.lineId
      ? [
          {
            label: "LINEで問い合わせる",
            icon: <Share2 className="h-5 w-5" aria-hidden />,
            value: jobDetail.contact.lineId,
            href: `line://ti/p/${jobDetail.contact.lineId}`,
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
            href="/job"
            className="flex items-center gap-2 text-sm font-medium text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="一覧に戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">仕事：詳細ページ</p>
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
              src={jobDetail.galleryImages[0]}
              alt={`${jobDetail.title}の写真`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 600px"
              priority
            />

            <div className="absolute right-3 top-3 rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">
              1/{jobDetail.galleryImages.length}
            </div>
          </div>
          <div className="flex items-center justify-center gap-1 py-3">
            {jobDetail.galleryImages.map((_, index) => (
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
            {jobDetail.title}
          </h1>
          <p className="text-base font-medium text-gray-600">
            {jobDetail.jobDetails.storeName}
          </p>

          <dl className="space-y-3 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">エリア</span>
              <div className="flex items-center gap-2 font-semibold">
                <span>{jobDetail.area}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CircleDollarSign className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">時給</span>
              <span className="text-lg font-bold text-[var(--accent-strong)]">
                {hourlyRateLabel}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock4 className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">勤務時間</span>
              <span className="font-semibold text-gray-900">
                {jobDetail.jobDetails.workHours}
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
              path="job"
              title={jobDetail.title}
              area={jobDetail.area}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)] hover:text-[var(--accent-strong)]"
            />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-semibold text-gray-900">仕事詳細</p>
          </div>

          <dl className="space-y-4 text-sm text-gray-800">
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">お店の名前</span>
              <span className="font-semibold">
                {jobDetail.jobDetails.storeName}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">エリア</span>
              <span className="font-semibold">{jobDetail.area}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">勤務地</span>
              <span className="font-semibold leading-6">
                {jobDetail.jobDetails.address}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">アクセス</span>
              <span className="font-semibold leading-6">
                {jobDetail.jobDetails.access}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">仕事開始予定日</span>
              <span className="font-semibold">
                {jobDetail.jobDetails.startTiming}
              </span>
            </div>
            {jobDetail.jobDetails.requirements.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-gray-500">応募条件</span>
                {/* <div className="flex flex-wrap gap-2">
                  {jobDetail.jobDetails.requirements.map((requirement) => (
                    <span
                      key={requirement}
                      className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-800"
                    >
                      {requirement}
                    </span>
                  ))}
                </div> */}
                <span className="font-semibold">
                {jobDetail.jobDetails.requirements}
              </span>
              </div>
            )}
            {jobDetail.jobDetails.benefits.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-gray-500">待遇・福利厚生</span>
                <div className="flex flex-wrap gap-2">
                  {jobDetail.jobDetails.benefits.map((benefit) => (
                    <span
                      key={benefit}
                      className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-strong)]"
                    >
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </dl>
          <h2 className="text-lg font-semibold text-gray-900">詳細説明</h2>
          <ExpandableText
            text={jobDetail.description}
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