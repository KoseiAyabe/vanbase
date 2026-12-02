"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PostFormShell, {
  type FieldProps,
  type SubmitPayload,
  type NewImageItem,
} from "@/components/PostFormShell";
import { areaOptions } from "@/lib/mock/areas";
import {
  convertAreaToEnglish,
  convertMarketConditionToEnglish,
  marketConditionOptions,
} from "@/lib/translations";
import { supabaseAuth } from "@/lib/supabase/client";
import { uploadPostImagesOnly } from "@/lib/postImageUploads";

const MarketNewPostPage = () => {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [area, setArea] = useState("");
  const [condition, setCondition] = useState("");
  const [handoffMethod, setHandoffMethod] = useState("");
  const [description, setDescription] = useState("");
  const [extraNote, setExtraNote] = useState("");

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
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const postId = crypto.randomUUID();
    const slug = `market-${Date.now()}`;

    const {
      data: { session },
    } = await supabaseAuth.auth.getSession();
    const userId = session?.user?.id ?? "";

    const newFiles = orderedItems
      .filter((item): item is NewImageItem => item.type === "new")
      .map((item) => item.file);
    const imageUploads = await uploadPostImagesOnly(postId, newFiles);

    const { data: createdPost, error: rpcError } = await supabaseAuth.rpc(
      "create_market_post",
      {
        p_post: {
          id: postId,
          category: "market",
          slug,
          title: title.trim(),
          status: "open",
          area: convertAreaToEnglish(area),
          money: Number(price),
          description: description.trim(),
          expires_at: expiresAt.toISOString(),
          is_hidden: false,
          created_by: userId,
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
        p_post_images: imageUploads,
      },
    );

    if (rpcError) throw new Error(rpcError.message);
    if (!createdPost) throw new Error("投稿の作成に失敗しました。");

    alert("投稿が完了しました。");
    router.push(`/market/${slug}`);
  };

  return (
    <PostFormShell
      pageTitle="出品の新規投稿"
      backHref="/market"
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

export default MarketNewPostPage;
