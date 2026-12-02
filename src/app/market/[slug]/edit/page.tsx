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
  convertMarketConditionToEnglish,
  convertMarketConditionToJapanese,
  marketConditionOptions,
} from "@/lib/translations";
import { supabaseAuth } from "@/lib/supabase/client";
import { uploadPostImagesOnly } from "@/lib/postImageUploads";

const MarketEditPage = ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = use(params);
  const router = useRouter();

  const [isLoadingData, setIsLoadingData] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [postId, setPostId] = useState("");
  const [existingImages, setExistingImages] = useState<
    { id: string; path: string }[]
  >([]);

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [area, setArea] = useState("");
  const [condition, setCondition] = useState("");
  const [handoffMethod, setHandoffMethod] = useState("");
  const [description, setDescription] = useState("");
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
      const d = post.market_details;

      setPostId(post.id);
      setExistingImages(
        (
          (post.post_images ?? []) as {
            id: string;
            path: string;
            sort_order: number | null;
          }[]
        )
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map(({ id, path }) => ({ id, path })),
      );
      setTitle(post.title);
      setArea(convertAreaToJapanese(post.area));
      setPrice(String(post.money));
      setDescription(post.description ?? "");
      setCondition(convertMarketConditionToJapanese(d.condition));
      setHandoffMethod(d.handoff_method ?? "");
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
    if (!price.trim() || Number.isNaN(Number(price)) || Number(price) < 0)
      errs.price = "金額を正しく入力してください。";
    if (!area) errs.area = "エリアを選択してください。";
    if (!condition) errs.condition = "商品の状態を選択してください。";
    if (!handoffMethod.trim())
      errs.handoffMethod = "受け渡し方法を入力してください。";
    if (!description.trim())
      errs.description = "商品の説明を入力してください。";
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
        return {
          path: (item as ExistingImageItem).path,
          sort_order: sortOrder,
          mime: null,
          bytes: null,
          width: null,
          height: null,
        };
      }
      const upload = rawNewUploads[newIdx++];
      return { ...upload, sort_order: sortOrder };
    });

    const { data: updatedPost, error: rpcError } = await supabaseAuth.rpc(
      "update_market_post",
      {
        p_post_id: postId,
        p_post: {
          title: title.trim(),
          area: convertAreaToEnglish(area),
          money: Number(price),
          description: description.trim(),
        },
        p_market_details: {
          condition: convertMarketConditionToEnglish(condition),
          handoff_method: handoffMethod.trim(),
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
    router.push(`/market/${slug}`);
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
      pageTitle="出品の編集"
      backHref={`/market/${slug}`}
      submitLabel="更新する"
      existingImages={existingImages}
      initialContactMethods={initialContactMethods}
      validateFields={validateFields}
      onSubmit={handleSubmit}
      renderFields={({
        inputClassName,
        hasError,
        errors,
        isLocked,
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
              placeholder="商品名を入力してください"
              disabled={isLocked}
            />
            {hasError("title") && (
              <p className="text-sm text-red-500">{errors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>金額</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <div className="relative">
              <input
                type="number"
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                  hasError("price") ? "border-red-400" : "border-gray-200"
                }`}
                placeholder="10"
                disabled={isLocked}
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-gray-400">
                CAD
              </span>
            </div>
            {hasError("price") && (
              <p className="text-sm text-red-500">{errors.price}</p>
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
              <span>商品の状態</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                hasError("condition") ? "border-red-400" : "border-gray-200"
              }`}
              disabled={isLocked}
            >
              <option value="">選択してください</option>
              {marketConditionOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {hasError("condition") && (
              <p className="text-sm text-red-500">{errors.condition}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>受け渡し方法</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <textarea
              rows={3}
              value={handoffMethod}
              onChange={(e) => setHandoffMethod(e.target.value)}
              className={inputClassName("handoffMethod")}
              placeholder="例：配送可能・直接の受け渡しのみなど"
              disabled={isLocked}
            />
            {hasError("handoffMethod") && (
              <p className="text-sm text-red-500">{errors.handoffMethod}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>商品の説明</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClassName("description")}
              placeholder="例：商品の状態、使用期間、付属品など"
              disabled={isLocked}
            />
            {hasError("description") && (
              <p className="text-sm text-red-500">{errors.description}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>その他</span>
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

export default MarketEditPage;
