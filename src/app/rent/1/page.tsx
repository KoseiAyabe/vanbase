"use client";

import Footer from "@/components/Footer";
import { rentListings } from "@/lib/mock/rentListings";
import {
  ArrowLeft,
  CalendarClock,
  Heart,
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
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

const listing = rentListings[0];

const priceLabel = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: listing.currency,
  maximumFractionDigits: 0,
}).format(listing.priceMonthly);

const galleryImages =
  listing.images.length > 0
    ? listing.images
    : [
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
      ];

const detailInfo = {
  roomType: "マスタールーム",
  area: listing.area,
  address: "123 Downtown Street, Vancouver, BC",
  access: "スカイトレイン駅から徒歩5分、バス停まで徒歩2分",
  earliestMoveIn: "即日入居可",
  conditions: ["女性限定", "禁煙"],
  equipments: ["家具付き", "WiFi込み", "洗濯機・乾燥機", "キッチン共用"],
  deposit: "$600",
  postedAt: listing.postedAt,
  author: "Ayumi",
};

const descriptionText =
  "駅から近く生活に便利なロケーションです。大きな窓から自然光がたっぷり入り、明るく清潔な空間です。家具や収納が揃っているので、すぐに新しい生活を始められます。静かな環境で落ち着いて過ごしたい方にぴったりです。周辺にはカフェやスーパーもあり、休日も楽しめます。";

const contactMethods = [
  {
    label: "メールで問い合わせる",
    icon: <Mail className="h-5 w-5" aria-hidden />,
  },
  {
    label: "電話で問い合わせる",
    icon: <Phone className="h-5 w-5" aria-hidden />,
  },
];

export default function RentDetailPage() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const pathname = usePathname();
  const maxLength = 100;
  const shouldTruncate = descriptionText.length > maxLength;
  const displayText = isExpanded || !shouldTruncate 
    ? descriptionText 
    : descriptionText.slice(0, maxLength) + "...";

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${pathname}`;
    const shareData = {
      title: listing.title,
      text: `${listing.title} - ${listing.area} ${priceLabel}/月`,
      url: shareUrl,
    };

    // Web Share APIが利用可能な場合（主にモバイル/タブレット）
    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        // ユーザーが共有をキャンセルした場合などはエラーを無視
        if ((error as Error).name !== "AbortError") {
          console.error("共有エラー:", error);
        }
      }
    } else {
      // PCなど、Web Share APIが利用できない場合はリンクをコピー
      try {
        await navigator.clipboard.writeText(shareUrl);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 2000);
      } catch (error) {
        console.error("コピーエラー:", error);
        // フォールバック: テキストエリアを使用
        const textArea = document.createElement("textarea");
        textArea.value = shareUrl;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand("copy");
          setShowToast(true);
          setTimeout(() => setShowToast(false), 2000);
        } catch (err) {
          console.error("フォールバックコピーエラー:", err);
        }
        document.body.removeChild(textArea);
      }
    }
  };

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
          <p className="text-base font-semibold text-gray-900">賃貸：詳細ページ</p>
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
              src={galleryImages[0]}
              alt={`${listing.title}の写真`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 600px"
              priority
            />

            <div className="absolute right-3 top-3 rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">
              1/{galleryImages.length}
            </div>
          </div>
          <div className="flex items-center justify-center gap-1 py-3">
            {galleryImages.map((_, index) => (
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
            {listing.title}
          </h1>

          <dl className="space-y-3 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">エリア</span>
              <div className="flex items-center gap-2 font-semibold">
                <span>{listing.area}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CircleDollarSign className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">家賃</span>
              <span className="text-lg font-bold text-[var(--accent-strong)]">{priceLabel}/月</span>
            </div>
            <div className="flex items-center gap-2">
              <BadgeDollarSign className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">デポジット</span>
              <span className="font-semibold text-gray-900">{detailInfo.deposit}</span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">投稿日</span>
              <div className="flex items-center gap-2 font-semibold">
                <span>{detailInfo.postedAt}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-400" />
              <span className="w-20 text-gray-500">投稿者</span>
              <span className="font-semibold text-gray-900">
                {detailInfo.author}
              </span>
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
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)] hover:text-[var(--accent-strong)]"
            >
              <Share2 className="h-4 w-4" />
              共有
            </button>
          </div>
          <div className="space-y-1">
            <p className="text-lg font-semibold text-gray-900">物件詳細</p>
          </div>

          <dl className="space-y-4 text-sm text-gray-800">
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">部屋の種類</span>
              <span className="font-semibold">{detailInfo.roomType}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">エリア</span>
              <span className="font-semibold">{detailInfo.area}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">住所</span>
              <span className="font-semibold leading-6">
                {detailInfo.address}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">アクセス</span>
              <span className="font-semibold leading-6">
                {detailInfo.access}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-500">最短入居日</span>
              <span className="font-semibold">{detailInfo.earliestMoveIn}</span>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-gray-500">入居条件</span>
              <div className="flex flex-wrap gap-2">
                {detailInfo.conditions.map((condition) => (
                  <span
                    key={condition}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-800"
                  >
                    {condition}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-gray-500">設備</span>
              <div className="flex flex-wrap gap-2">
                {detailInfo.equipments.map((equipment) => (
                  <span
                    key={equipment}
                    className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-strong)]"
                  >
                    {equipment}
                  </span>
                ))}
              </div>
            </div>
          </dl>
          <h2 className="text-lg font-semibold text-gray-900">詳細説明</h2>
          <p className="leading-7 text-gray-800">{displayText}</p>
          {shouldTruncate && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-sm font-semibold text-[var(--accent-strong)] underline-offset-4 transition hover:underline"
            >
              {isExpanded ? "閉じる" : "続きを読む"}
            </button>
          )}
        </section>

        <section className="mt-3 space-y-5 bg-white px-5 py-6 shadow-sm ring-1 ring-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">お問い合わせ先</h3>
          {/* <div className="space-y-3 text-sm text-gray-800">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-gray-400" />
              <span>ayumi@example.com</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-gray-400" />
              <span>(604) 123-4567</span>
            </div>
          </div> */}

          <div className="grid gap-3 sm:grid-cols-2">
            {contactMethods.map((method) => (
              <button
                key={method.label}
                type="button"
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--accent-strong)] bg-[var(--accent-strong)] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
              >
                {method.icon}
                {method.label}
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* トースト通知 */}
      {showToast && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 animate-in fade-in slide-in-from-bottom-4">
          <div className="rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white shadow-lg">
            リンクをコピーしました
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}