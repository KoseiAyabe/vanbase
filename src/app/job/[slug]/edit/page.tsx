"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PostFormShell, {
  type FieldProps,
  type SubmitPayload,
  type ContactMethods,
  type NewImageItem,
  type ExistingImageItem,
} from "@/components/PostFormShell";
import { areaOptions } from "@/lib/mock/areas";
import {
  convertAreaToEnglish,
  convertAreaToJapanese,
  convertBenefitsToEnglish,
  convertBenefitsToJapanese,
  convertWorkTypeToEnglish,
  convertWorkTypeToJapanese,
} from "@/lib/translations";
import { supabaseAuth } from "@/lib/supabase/client";
import { uploadPostImagesOnly } from "@/lib/postImageUploads";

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

const JobEditPage = ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = use(params);
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];

  const [isLoadingData, setIsLoadingData] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [postId, setPostId] = useState("");
  const [existingImages, setExistingImages] = useState<{ id: string; path: string }[]>([]);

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

  const [initialContactMethods, setInitialContactMethods] =
    useState<ContactMethods>({
      email: { checked: false, value: "" },
      phone: { checked: false, value: "" },
      line: { checked: false, value: "" },
    });

  useEffect(() => {
    const load = async () => {
      const {
        data: { session },
      } = await supabaseAuth.auth.getSession();
      if (!session) {
        setLoadError("ログインしてください。");
        setIsLoadingData(false);
        return;
      }

      const res = await fetch(`/api/posts/${slug}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (!res.ok) {
        setLoadError(
          res.status === 403
            ? "この投稿を編集する権限がありません。"
            : "データの取得に失敗しました。",
        );
        setIsLoadingData(false);
        return;
      }

      const post = await res.json();
      const d = post.job_details;

      setPostId(post.id);
      setExistingImages(
        ((post.post_images ?? []) as { id: string; path: string; sort_order: number | null }[])
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map(({ id, path }) => ({ id, path })),
      );
      setTitle(post.title);
      setArea(convertAreaToJapanese(post.area));
      setWage(String(post.money));
      setJobDescription(post.description ?? "");
      setStoreName(d.store_name ?? "");
      setAddress(d.address ?? "");
      setAccess(d.access ?? "");
      setWorkType(convertWorkTypeToJapanese(d.work_hours));
      setRequirements(d.requirements ?? "");
      setStartTiming(d.start_timing ?? "");
      setSelectedBenefits(convertBenefitsToJapanese(d.benefits ?? []));
      setExtraNote(d.extra_note ?? "");

      setInitialContactMethods({
        email: { checked: !!d.contact_email, value: d.contact_email ?? "" },
        phone: { checked: !!d.contact_phone, value: d.contact_phone ?? "" },
        line: {
          checked: !!d.contact_line_id,
          value: d.contact_line_id ?? "",
        },
      });

      setIsLoadingData(false);
    };

    load().catch(() => {
      setLoadError("データの取得に失敗しました。");
      setIsLoadingData(false);
    });
  }, [slug]);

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
    const newFiles = orderedItems
      .filter((item): item is NewImageItem => item.type === "new")
      .map((item) => item.file);
    const rawNewUploads = newFiles.length
      ? await uploadPostImagesOnly(postId, newFiles)
      : [];

    let newIdx = 0;
    const allImages = orderedItems.map((item, sortOrder) => {
      if (item.type === "existing") {
        return { path: (item as ExistingImageItem).path, sort_order: sortOrder, mime: null, bytes: null, width: null, height: null };
      }
      const upload = rawNewUploads[newIdx++];
      return { ...upload, sort_order: sortOrder };
    });

    const { data: updatedPost, error: rpcError } = await supabaseAuth.rpc(
      "update_job_post",
      {
        p_post_id: postId,
        p_post: {
          title: title.trim(),
          area: convertAreaToEnglish(area),
          money: Number(wage),
          description: jobDescription.trim(),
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
        p_all_images: allImages,
      },
    );

    if (rpcError) throw new Error(rpcError.message);
    if (!updatedPost) throw new Error("更新に失敗しました。");

    alert("更新が完了しました。");
    router.push(`/job/${slug}`);
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-red-500">
        {loadError}
      </div>
    );
  }

  if (isLoadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
        読み込み中...
      </div>
    );
  }

  return (
    <PostFormShell
      pageTitle="仕事の編集"
      existingImages={existingImages}
      backHref={`/job/${slug}`}
      submitLabel="更新する"
      initialContactMethods={initialContactMethods}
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
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60"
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
                className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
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
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60"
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60"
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="追加の情報があれば記入してください"
              disabled={isLocked}
            />
          </div>
        </>
      )}
    />
  );
};

export default JobEditPage;
