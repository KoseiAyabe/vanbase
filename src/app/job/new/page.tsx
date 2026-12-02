"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PostFormShell, {
  type FieldProps,
  type SubmitPayload,
  type NewImageItem,
} from "@/components/PostFormShell";
import {
  areaOptions,
  convertAreaToEnglish,
  convertBenefitsToEnglish,
  convertWorkTypeToEnglish,
  benefitOptions,
  workTypeOptions,
} from "@/lib/translations";
import { supabaseAuth } from "@/lib/supabase/client";
import { getTodayDateString } from "@/lib/formatters";
import { uploadPostImagesOnly } from "@/lib/postImageUploads";

const JobNewPostPage = () => {
  const router = useRouter();
  const today = getTodayDateString();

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

  const validateFields = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = "タイトルを入力してください。";
    if (!storeName.trim()) errs.storeName = "お店の名前を入力してください。";
    if (!area) errs.area = "エリアを選択してください。";
    if (!address.trim()) errs.address = "勤務地を入力してください。";
    if (!wage.trim() || Number.isNaN(Number(wage)) || Number(wage) <= 0)
      errs.wage = "時給を正しく入力してください。";
    if (!workType) errs.workType = "勤務形態を選択してください。";
    if (!jobDescription.trim())
      errs.jobDescription = "仕事内容を入力してください。";
    return errs;
  };

  const handleSubmit = async ({ orderedItems, contact }: SubmitPayload) => {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const postId = crypto.randomUUID();
    const slug = `job-${Date.now()}`;

    const {
      data: { session },
    } = await supabaseAuth.auth.getSession();
    const userId = session?.user?.id ?? "";

    const newFiles = orderedItems
      .filter((item): item is NewImageItem => item.type === "new")
      .map((item) => item.file);
    const imageUploads = await uploadPostImagesOnly(postId, newFiles);

    const { data: createdPost, error: rpcError } = await supabaseAuth.rpc(
      "create_job_post",
      {
        p_post: {
          id: postId,
          category: "job",
          slug,
          title: title.trim(),
          status: "open",
          area: convertAreaToEnglish(area),
          money: Number(wage),
          description: jobDescription.trim(),
          expires_at: expiresAt.toISOString(),
          is_hidden: false,
          created_by: userId,
        },
        p_job_details: {
          store_name: storeName.trim(),
          address: address.trim(),
          access: access.trim() || null,
          work_hours: convertWorkTypeToEnglish(workType),
          requirements: requirements.trim() || null,
          start_timing: startTiming || null,
          benefits: selectedBenefits.length
            ? convertBenefitsToEnglish(selectedBenefits)
            : null,
          extra_note: extraNote.trim() || null,
          contact_email: contact.email.checked
            ? contact.email.value.trim()
            : null,
          contact_phone: contact.phone.checked
            ? contact.phone.value.trim()
            : null,
          contact_line_id: contact.line.checked
            ? contact.line.value.trim()
            : null,
        },
        p_post_images: imageUploads,
      },
    );

    if (rpcError) throw new Error(rpcError.message);
    if (!createdPost) throw new Error("投稿の作成に失敗しました。");

    alert("投稿が完了しました。");
    router.push(`/job/${slug}`);
  };

  return (
    <PostFormShell
      pageTitle="仕事の新規投稿"
      backHref="/job"
      validateFields={validateFields}
      onSubmit={handleSubmit}
      renderFields={({
        inputClassName,
        hasError,
        errors,
        isLocked,
        toggleSelection,
      }: FieldProps) => (
        <>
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
              disabled={isLocked}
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
              disabled={isLocked}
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
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                hasError("area") ? "border-red-400" : "border-gray-200"
              }`}
              disabled={isLocked}
            >
              <option value="">選択してください</option>
              {areaOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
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
              disabled={isLocked}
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="例：バス停・Skytrainの駅など"
              disabled={isLocked}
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
                className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                  hasError("wage") ? "border-red-400" : "border-gray-200"
                }`}
                placeholder="17.85"
                disabled={isLocked}
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-gray-400">
                CAD
              </span>
            </div>
            {hasError("wage") && (
              <p className="text-sm text-red-500">{errors.wage}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>勤務形態</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <select
              value={workType}
              onChange={(e) => setWorkType(e.target.value)}
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                hasError("workType") ? "border-red-400" : "border-gray-200"
              }`}
              disabled={isLocked}
            >
              <option value="">選択してください</option>
              {workTypeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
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
              disabled={isLocked}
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="例：英語レベル、ビザの期間、経験有無など"
              disabled={isLocked}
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isLocked}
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
                    disabled={isLocked}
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="追加の情報があれば記入してください"
              disabled={isLocked}
            />
          </div>
        </>
      )}
    />
  );
};

export default JobNewPostPage;
