"use client";

import Footer from "@/components/Footer";
import { ArrowLeft, Camera, Plus, Save } from "lucide-react";
import Link from "next/link";
import { areaOptions } from "@/lib/mock/areas";
import { useState } from "react";
import {
  convertAreaToEnglish,
  convertBenefitsToEnglish,
  convertWorkTypeToEnglish,
} from "@/lib/translations";
import { supabaseFetch } from "@/lib/supabase/client";
import type { Post } from "@/lib/supabase/types";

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
];

const JobNewPostPage = () => {
  const [title, setTitle] = useState("");
  const [storeName, setStoreName] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [access, setAccess] = useState("");
  const [wage, setWage] = useState("");
  const [workType, setWorkType] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [startTiming, setStartTiming] = useState("");
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [extraNote, setExtraNote] = useState("");
  const [contactMethods, setContactMethods] = useState({
    email: { checked: false, value: "" },
    phone: { checked: false, value: "" },
    line: { checked: false, value: "" },
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  // 今日の日付をYYYY-MM-DD形式で取得
  const today = new Date().toISOString().split("T")[0];

  const hasError = (field: string) => Boolean(errors[field]);
  const inputClassName = (field: string) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
      hasError(field) ? "border-red-400" : "border-gray-200"
    }`;

  const toggleSelection = (
    value: string,
    current: string[],
    setCurrent: (items: string[]) => void,
  ) => {
    if (current.includes(value)) {
      setCurrent(current.filter((item) => item !== value));
    } else {
      setCurrent([...current, value]);
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!title.trim()) {
      nextErrors.title = "タイトルを入力してください。";
    }
    if (!storeName.trim()) {
      nextErrors.storeName = "お店の名前を入力してください。";
    }
    if (!area || area === "選択してください") {
      nextErrors.area = "エリアを選択してください。";
    }
    if (!address.trim()) {
      nextErrors.address = "勤務地を入力してください。";
    }
    if (!wage.trim() || Number.isNaN(Number(wage)) || Number(wage) <= 0) {
      nextErrors.wage = "時給を正しく入力してください。";
    }
    if (!workType || workType === "選択してください") {
      nextErrors.workType = "勤務形態を選択してください。";
    }
    if (!jobDescription.trim()) {
      nextErrors.jobDescription = "仕事内容を入力してください。";
    }

    const emailValue = contactMethods.email.value.trim();
    const phoneValue = contactMethods.phone.value.trim();
    const lineValue = contactMethods.line.value.trim();
    const hasContact =
      (contactMethods.email.checked && emailValue) ||
      (contactMethods.phone.checked && phoneValue) ||
      (contactMethods.line.checked && lineValue);

    if (!hasContact) {
      nextErrors.contact = "いずれかの連絡先を入力してください。";
    }

    if (contactMethods.email.checked) {
      if (!emailValue) {
        nextErrors.email = "メールアドレスを入力してください。";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
        nextErrors.email = "メールアドレスの形式が正しくありません。";
      }
    }

    if (contactMethods.phone.checked) {
      const phoneDigits = phoneValue.replace(/\D/g, "");
      if (!phoneValue) {
        nextErrors.phone = "電話番号を入力してください。";
      } else if (phoneDigits.length < 7) {
        nextErrors.phone = "電話番号の形式が正しくありません。";
      }
    }

    if (contactMethods.line.checked && !lineValue) {
      nextErrors.line = "LINE IDを入力してください。";
    }

    return nextErrors;
  };

  const handleSubmit = async () => {
    setSubmitError("");
    setSubmitSuccess(false);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const DEV_USER_ID = "00000000-0000-0000-0000-000000000000";

    const postPayload = {
      category: "job",
      slug: `job-${Date.now()}`,
      title: title.trim(),
      status: "open",
      area: convertAreaToEnglish(area),
      money: Number(wage),
      description: jobDescription.trim(),
      expires_at: expiresAt.toISOString(),
      is_hidden: false,
      created_by: DEV_USER_ID,
    };

    const contactEmail = contactMethods.email.checked
      ? contactMethods.email.value.trim()
      : null;
    const contactPhone = contactMethods.phone.checked
      ? contactMethods.phone.value.trim()
      : null;
    const contactLineId = contactMethods.line.checked
      ? contactMethods.line.value.trim()
      : null;

    setIsSubmitting(true);
    try {
      const createdPosts = await supabaseFetch<Post[]>("posts", {}, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(postPayload),
      });

      const createdPost = createdPosts[0];
      if (!createdPost) {
        throw new Error("投稿の作成に失敗しました。");
      }

      await supabaseFetch("job_details", {}, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          post_id: createdPost.id,
          store_name: storeName.trim(),
          address: address.trim(),
          access: access.trim() ? access.trim() : null,
          work_hours: convertWorkTypeToEnglish(workType),
          requirements: requirements.trim() ? requirements.trim() : null,
          start_timing: startTiming ? startTiming : null,
          benefits: selectedBenefits.length
            ? convertBenefitsToEnglish(selectedBenefits)
            : null,
          extra_note: extraNote.trim() ? extraNote.trim() : null,
          contact_email: contactEmail,
          contact_phone: contactPhone,
          contact_line_id: contactLineId,
        }),
      });

      setSubmitSuccess(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "投稿の登録に失敗しました。",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasValidationErrors = Object.keys(errors).length > 0;
  const helperMessage = submitSuccess
    ? "投稿が完了しました。"
    : submitError
      ? submitError
      : hasValidationErrors
        ? "必須項目を入力してください"
        : "";
  const helperMessageClass = submitSuccess
    ? "text-green-600"
    : submitError
      ? "text-red-500"
      : "text-[var(--accent-strong)]";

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
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClassName("title")}
              placeholder="例：日本語対応可能なキッチンスタッフ募集"
            />
            {hasError("title") && (
              <p className="text-sm text-red-500">{errors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>お店の名前</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className={inputClassName("storeName")}
              placeholder="例：ABC Japanese restaurant"
            />
            {hasError("storeName") && (
              <p className="text-sm text-red-500">{errors.storeName}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>エリア</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
                hasError("area") ? "border-red-400" : "border-gray-200"
              }`}
            >
              <option value="">選択してください</option>
              {areaOptions.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
            {hasError("area") && (
              <p className="text-sm text-red-500">{errors.area}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>勤務地</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={inputClassName("address")}
              placeholder="例：住所や最寄りの情報"
            />
            {hasError("address") && (
              <p className="text-sm text-red-500">{errors.address}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>アクセス</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <input
              value={access}
              onChange={(e) => setAccess(e.target.value)}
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
                value={wage}
                onChange={(e) => setWage(e.target.value)}
                className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
                  hasError("wage") ? "border-red-400" : "border-gray-200"
                }`}
                placeholder="17.85"
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-gray-400">
                CAD
              </span>
            </div>
            {hasError("wage") && (
              <p className="text-sm text-red-500">{errors.wage}</p>
            )}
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
            <select
              value={workType}
              onChange={(e) => setWorkType(e.target.value)}
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
                hasError("workType") ? "border-red-400" : "border-gray-200"
              }`}
            >
              <option value="">選択してください</option>
              {workTypeOptions.map((workType) => (
                <option key={workType} value={workType}>
                  {workType}
                </option>
              ))}
            </select>
            {hasError("workType") && (
              <p className="text-sm text-red-500">{errors.workType}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>仕事内容</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <textarea
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className={inputClassName("jobDescription")}
              placeholder="例：キッチン（調理補助、ドリンク、ディッシュウォッシュなど）"
            />
            {hasError("jobDescription") && (
              <p className="text-sm text-red-500">{errors.jobDescription}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>応募条件</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <textarea
              rows={3}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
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
              value={startTiming}
              onChange={(e) => setStartTiming(e.target.value)}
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
                    checked={selectedBenefits.includes(benefit)}
                    onChange={() =>
                      toggleSelection(
                        benefit,
                        selectedBenefits,
                        setSelectedBenefits,
                      )
                    }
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
              value={extraNote}
              onChange={(e) => setExtraNote(e.target.value)}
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
                  className={inputClassName("email")}
                  placeholder="例：example@email.com"
                />
              )}
              {hasError("email") && (
                <p className="text-sm text-red-500">{errors.email}</p>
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
                  className={inputClassName("phone")}
                  placeholder="例：604-123-4567"
                />
              )}
              {hasError("phone") && (
                <p className="text-sm text-red-500">{errors.phone}</p>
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
                  className={inputClassName("line")}
                  placeholder="例：line_id_123"
                />
              )}
              {hasError("line") && (
                <p className="text-sm text-red-500">{errors.line}</p>
              )}
            </div>
            {hasError("contact") && (
              <p className="text-sm text-red-500">{errors.contact}</p>
            )}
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
          {helperMessage && (
            <p className={`mb-2 text-xs font-semibold ${helperMessageClass}`}>
              {helperMessage}
            </p>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full rounded-full bg-[var(--accent-strong)] px-4 py-4 text-base font-semibold text-white shadow-lg shadow-[var(--accent-strong)]/30 transition hover:translate-y-[-1px] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
          >
            投稿する
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobNewPostPage;
