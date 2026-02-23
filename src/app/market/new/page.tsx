"use client";

import Footer from "@/components/Footer";
import PostImageUploader from "@/components/PostImageUploader";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { areaOptions } from "@/lib/mock/areas";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  convertAreaToEnglish,
  convertMarketConditionToEnglish,
} from "@/lib/translations";
import { supabaseAuth } from "@/lib/supabase/client";
import { uploadPostImagesOnly } from "@/lib/postImageUploads";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";

const conditionOptions = [
  "新品・未使用", // 新品で購入し一度も使用していない
  "未使用に近い", // 数回使用し、あまり使用感がない
  "目立った傷や汚れなし", // 細かな使用感・傷・汚れはあるが、目立たない
  "やや傷や汚れあり", // 目に付く傷や汚れがある
  "傷や汚れあり", // 多くの人が見てわかるような傷や汚れがある
];

const MarketNewPostPage = () => {
  const { isChecking } = useAuthGuard();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [area, setArea] = useState("");
  const [condition, setCondition] = useState("");
  const [handoffMethod, setHandoffMethod] = useState("");
  const [description, setDescription] = useState("");
  const [extraNote, setExtraNote] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [contactMethods, setContactMethods] = useState({
    email: { checked: false, value: "" },
    phone: { checked: false, value: "" },
    line: { checked: false, value: "" },
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
        読み込み中...
      </div>
    );
  }

  const isLocked = submitSuccess || isSubmitting;

  const hasError = (field: string) => Boolean(errors[field]);
  const inputClassName = (field: string) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
      hasError(field) ? "border-red-400" : "border-gray-200"
    }`;

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!title.trim()) {
      nextErrors.title = "タイトルを入力してください。";
    }
    if (!price.trim() || Number.isNaN(Number(price)) || Number(price) < 0) {
      nextErrors.price = "金額を正しく入力してください。";
    }
    if (!area || area === "選択してください") {
      nextErrors.area = "エリアを選択してください。";
    }
    if (!condition || condition === "選択してください") {
      nextErrors.condition = "商品の状態を選択してください。";
    }
    if (!handoffMethod.trim()) {
      nextErrors.handoffMethod = "受け渡し方法を入力してください。";
    }
    if (!description.trim()) {
      nextErrors.description = "商品の説明を入力してください。";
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
    if (submitSuccess) return;
    setSubmitError("");
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const postId = crypto.randomUUID();
    const slug = `market-${Date.now()}`;

    const { data: { session } } = await supabaseAuth.auth.getSession();
    const userId = session?.user?.id ?? "";

    const postPayload = {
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
      // const { data: { session } } = await supabaseAuth.auth.getSession();
      // console.log("session user:", session?.user?.id);
      // console.log("postPayload before insert");

      const imageUploads = await uploadPostImagesOnly(postId, selectedImages);

      const { data: createdPost, error: rpcError } = await supabaseAuth.rpc("create_market_post", {
        p_post: postPayload,
          p_market_details: {
            condition: convertMarketConditionToEnglish(condition),
            handoff_method: handoffMethod.trim(),
            extra_note: extraNote.trim() ? extraNote.trim() : null,
            contact_email: contactEmail,
            contact_phone: contactPhone,
            contact_line_id: contactLineId,
          },
          p_post_images: imageUploads,
      });

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      if (!createdPost) {
        throw new Error("投稿の作成に失敗しました。");
      }

      setSubmitSuccess(true);
      alert("投稿が完了しました。");
      router.push(`/market/${slug}`);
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
  const helperMessage = submitError
    ? submitError
    : hasValidationErrors
      ? "必須項目を入力してください"
      : "";
  const helperMessageClass = submitError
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
            出品の新規投稿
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
        <div className={submitSuccess ? "pointer-events-none opacity-60" : ""}>
          <PostImageUploader
            files={selectedImages}
            onChange={setSelectedImages}
          />
        </div>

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
                className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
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
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                hasError("area") ? "border-red-400" : "border-gray-200"
              }`}
              disabled={isLocked}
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
              <span>商品の状態</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                hasError("condition") ? "border-red-400" : "border-gray-200"
              }`}
              disabled={isLocked}
            >
              <option value="">選択してください</option>
              {conditionOptions.map((area) => (
                <option key={area} value={area}>
                  {area}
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="追加の情報があれば記入してください"
              disabled={isLocked}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>補足情報</span>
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
                  disabled={isLocked}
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
                  disabled={isLocked}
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
                  disabled={isLocked}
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
                  disabled={isLocked}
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
                  disabled={isLocked}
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
                  disabled={isLocked}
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
            disabled={isLocked}
            className="w-full rounded-full bg-[var(--accent-strong)] px-4 py-4 text-base font-semibold text-white shadow-lg shadow-[var(--accent-strong)]/30 transition hover:translate-y-[-1px] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
          >
            投稿する
          </button>
        </div>
      </div>
    </div>
  );
};

export default MarketNewPostPage;
