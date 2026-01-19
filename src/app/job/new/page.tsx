"use client";

import Footer from "@/components/Footer";
import { ArrowLeft, Camera, Plus, Save } from "lucide-react";
import Link from "next/link";
import { areaOptions } from "@/lib/mock/areas";
import { useState } from "react";

const benefitOptions = [
  "チップあり",
  "まかないあり",
  "割引あり",
  "制服支給あり",
  "柔軟なシフト",
  "ビザ援助あり",
  "駐車スペースあり",
  "Zone1圏内",
];

const workTypeOptions = [
  "正社員",
  "契約社員",
  "フルタイム",
  "パートタイム",
  "カジュアル（不定期・シフト制）",
  "その他（詳細説明欄に記載）",
]

const JobNewPostPage = () => {
  const [contractPeriodChecked, setContractPeriodChecked] = useState(false);
  const [contractPeriodValue, setContractPeriodValue] = useState("");
  const [contactMethods, setContactMethods] = useState({
    email: { checked: false, value: "" },
    phone: { checked: false, value: "" },
    line: { checked: false, value: "" },
  });
  // 今日の日付をYYYY-MM-DD形式で取得
  const today = new Date().toISOString().split("T")[0];
  const [earliestMoveInDate, setEarliestMoveInDate] = useState(today);

  return (
    <div className="relative min-h-screen bg-[var(--background)] text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="一覧に戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">
            仕事の新規投稿
          </p>
          <button
            type="button"
            className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent-strong)] transition hover:bg-[var(--accent-soft)]/80"
          >
            <Save className="h-4 w-4" />
            <span>下書き保存</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-screen-sm flex-col gap-6 px-4 pb-44 pt-6">
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800">写真</p>
            <p className="text-xs font-medium text-gray-400">最大5枚</p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 text-gray-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
              >
                <Camera className="h-7 w-7" />
              </div>
            ))}
          </div>

          <button
            type="button"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent-strong)] bg-white px-4 py-3 text-sm font-semibold text-[var(--accent-strong)] transition hover:bg-[var(--accent-soft)]/40"
          >
            <Plus className="h-5 w-5" />
            写真を追加
          </button>

          <div className="mt-4 space-y-1 text-xs text-gray-500">
            <p>最大5枚まで・1枚2MB以内・合計10MB以内</p>
            <p>アップロード時に自動圧縮されます</p>
            <p>位置情報（Exif）は自動削除されます</p>
          </div>
        </section>

        <section className="space-y-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>タイトル</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <input
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="例：日本語対応可能なキッチンスタッフ募集"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>お店の名前</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <input
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="例：ABC Japanese restaurant"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>エリア</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <select className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10">
              <option value="">選択してください</option>
              {areaOptions.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>勤務地</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <input
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="例：住所や最寄りの情報"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>アクセス</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <input
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="例：バス停・Skytrainの駅など"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>時給</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <div className="relative">
              <input
                type="number"
                inputMode="numeric"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
                placeholder="17.85"
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-gray-400">
                CAD
              </span>
            </div>
          </div>

          {/* <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>勤務形態</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="例：週20-30時間、シフト制、フルタイムなど"
            />
          </div> */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>勤務形態</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <select className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10">
              <option value="">選択してください</option>
              {workTypeOptions.map((workType) => (
                <option key={workType} value={workType}>
                  {workType}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>仕事内容</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="例：キッチン（調理補助、ドリンク、ディッシュウォッシュなど）"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>応募条件</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="例：英語レベル、ビザの期間、経験有無など"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>仕事開始予定日</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <input
              type="date"
              value={earliestMoveInDate}
              onChange={(e) => setEarliestMoveInDate(e.target.value)}
              min={today}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>待遇・福利厚生</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {benefitOptions.map((benefit) => (
                <label
                  key={benefit}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                  />
                  <span>{benefit}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>詳細情報</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="追加の情報があれば記入してください"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>連絡先</span>
              <span className="text-[var(--accent-strong)]">(必須・複数選択可)</span>
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60">
                <input
                  type="checkbox"
                  checked={contactMethods.email.checked}
                  onChange={(e) => {
                    setContactMethods({
                      ...contactMethods,
                      email: {
                        checked: e.target.checked,
                        value: e.target.checked ? contactMethods.email.value : "",
                      },
                    });
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                />
                <span>メール</span>
              </label>
              {contactMethods.email.checked && (
                <input
                  type="email"
                  value={contactMethods.email.value}
                  onChange={(e) =>
                    setContactMethods({
                      ...contactMethods,
                      email: { ...contactMethods.email, value: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
                  placeholder="例：example@email.com"
                />
              )}

              <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60">
                <input
                  type="checkbox"
                  checked={contactMethods.phone.checked}
                  onChange={(e) => {
                    setContactMethods({
                      ...contactMethods,
                      phone: {
                        checked: e.target.checked,
                        value: e.target.checked ? contactMethods.phone.value : "",
                      },
                    });
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                />
                <span>電話番号</span>
              </label>
              {contactMethods.phone.checked && (
                <input
                  type="tel"
                  inputMode="numeric"
                  value={contactMethods.phone.value}
                  onChange={(e) =>
                    setContactMethods({
                      ...contactMethods,
                      phone: { ...contactMethods.phone, value: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
                  placeholder="例：604-123-4567"
                />
              )}

              <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60">
                <input
                  type="checkbox"
                  checked={contactMethods.line.checked}
                  onChange={(e) => {
                    setContactMethods({
                      ...contactMethods,
                      line: {
                        checked: e.target.checked,
                        value: e.target.checked ? contactMethods.line.value : "",
                      },
                    });
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                />
                <span>LINE ID</span>
              </label>
              {contactMethods.line.checked && (
                <input
                  type="text"
                  value={contactMethods.line.value}
                  onChange={(e) =>
                    setContactMethods({
                      ...contactMethods,
                      line: { ...contactMethods.line, value: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
                  placeholder="例：line_id_123"
                />
              )}
            </div>
          </div>

        </section>

        <section className="rounded-2xl border border-yellow-100 bg-yellow-50 p-4 text-sm text-yellow-800 shadow-sm">
          <p className="font-semibold">投稿の有効期限：30日</p>
          <p className="mt-1">60日を超えた投稿は自動的にアーカイブされます</p>
          <p className="mt-1">必要であれば再投稿をお願いします</p>
        </section>

        <Footer />
      </main>

      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto w-full max-w-screen-sm px-4 py-4">
          <p className="mb-2 text-xs font-semibold text-[var(--accent-strong)]">
            必須項目を入力してください
          </p>
          <button
            type="button"
            className="w-full rounded-full bg-[var(--accent-strong)] px-4 py-4 text-base font-semibold text-white shadow-lg shadow-[var(--accent-strong)]/30 transition hover:translate-y-[-1px] hover:shadow-xl"
          >
            投稿する
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobNewPostPage;