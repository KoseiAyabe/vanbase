"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import Footer from "@/components/Footer";
import PostImageUploader, {
  type ImageItem,
  type NewImageItem,
  type ExistingImageItem,
} from "@/components/PostImageUploader";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import { getPostImageUrl } from "@/lib/postImages";

export type { ImageItem, NewImageItem, ExistingImageItem };

export type ContactMethod = { checked: boolean; value: string };
export type ContactMethods = {
  email: ContactMethod;
  phone: ContactMethod;
  line: ContactMethod;
};

export type SubmitPayload = {
  orderedItems: ImageItem[];
  contact: ContactMethods;
};

export type FieldProps = {
  inputClassName: (field: string) => string;
  hasError: (field: string) => boolean;
  errors: Record<string, string>;
  isLocked: boolean;
  toggleSelection: (
    value: string,
    current: string[],
    setCurrent: (v: string[]) => void,
  ) => void;
};

type Props = {
  pageTitle: string;
  backHref: string;
  submitLabel?: string;
  existingImages?: { id: string; path: string }[];
  initialContactMethods?: ContactMethods;
  renderFields: (props: FieldProps) => ReactNode;
  validateFields: () => Record<string, string>;
  onSubmit: (payload: SubmitPayload) => Promise<void>;
};

const PostFormShell = ({
  pageTitle,
  backHref,
  submitLabel = "投稿する",
  existingImages,
  initialContactMethods,
  renderFields,
  validateFields,
  onSubmit,
}: Props) => {
  const { isChecking } = useAuthGuard();
  const [imageItems, setImageItems] = useState<ImageItem[]>(
    (existingImages ?? []).map((img) => ({
      type: "existing" as const,
      id: img.id,
      url: getPostImageUrl(img.path),
      path: img.path,
    })),
  );
  const [contactMethods, setContactMethods] = useState<ContactMethods>(
    initialContactMethods ?? {
      email: { checked: false, value: "" },
      phone: { checked: false, value: "" },
      line: { checked: false, value: "" },
    },
  );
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

  const validateContact = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    const emailValue = contactMethods.email.value.trim();
    const phoneValue = contactMethods.phone.value.trim();
    const lineValue = contactMethods.line.value.trim();
    const hasContact =
      (contactMethods.email.checked && emailValue) ||
      (contactMethods.phone.checked && phoneValue) ||
      (contactMethods.line.checked && lineValue);

    if (!hasContact) errs.contact = "いずれかの連絡先を入力してください。";

    if (contactMethods.email.checked) {
      if (!emailValue) {
        errs.email = "メールアドレスを入力してください。";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
        errs.email = "メールアドレスの形式が正しくありません。";
      }
    }
    if (contactMethods.phone.checked) {
      const digits = phoneValue.replace(/\D/g, "");
      if (!phoneValue) {
        errs.phone = "電話番号を入力してください。";
      } else if (digits.length < 7) {
        errs.phone = "電話番号の形式が正しくありません。";
      }
    }
    if (contactMethods.line.checked && !lineValue) {
      errs.line = "LINE IDを入力してください。";
    }
    return errs;
  };

  const handleSubmit = async () => {
    if (submitSuccess) return;
    setSubmitError("");

    const allErrors = { ...validateFields(), ...validateContact() };
    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ orderedItems: imageItems, contact: contactMethods });
      setSubmitSuccess(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "投稿の登録に失敗しました。",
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

  const fieldProps: FieldProps = {
    inputClassName,
    hasError,
    errors,
    isLocked,
    toggleSelection,
  };

  return (
    <div className="relative min-h-screen bg-[var(--background)] text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4 py-3">
          <Link
            href={backHref}
            className="flex items-center gap-2 text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">{pageTitle}</p>
          <button
            type="button"
            className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent-strong)] transition hover:bg-[var(--accent-soft)]/80"
          >
            <Save className="h-4 w-4" />
            <span>下書き保存</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-screen-sm flex-col gap-6 px-4 pt-6 pb-44">
        <div className={submitSuccess ? "pointer-events-none opacity-60" : ""}>
          <PostImageUploader items={imageItems} onChange={setImageItems} />
        </div>

        <section className="space-y-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          {renderFields(fieldProps)}

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>連絡先</span>
              <span className="text-[var(--accent-strong)]">
                (必須・複数選択可)
              </span>
            </div>
            {hasError("contact") && (
              <p className="text-sm text-red-500">{errors.contact}</p>
            )}
            <div className="space-y-3">
              <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60">
                <input
                  type="checkbox"
                  checked={contactMethods.email.checked}
                  onChange={(e) =>
                    setContactMethods({
                      ...contactMethods,
                      email: {
                        checked: e.target.checked,
                        value: e.target.checked
                          ? contactMethods.email.value
                          : "",
                      },
                    })
                  }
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
                  onChange={(e) =>
                    setContactMethods({
                      ...contactMethods,
                      phone: {
                        checked: e.target.checked,
                        value: e.target.checked
                          ? contactMethods.phone.value
                          : "",
                      },
                    })
                  }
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
                  onChange={(e) =>
                    setContactMethods({
                      ...contactMethods,
                      line: {
                        checked: e.target.checked,
                        value: e.target.checked
                          ? contactMethods.line.value
                          : "",
                      },
                    })
                  }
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
          </div>
        </section>

        <section className="rounded-2xl border border-yellow-100 bg-yellow-50 p-4 text-sm text-yellow-800 shadow-sm">
          <p className="font-semibold">投稿の有効期限：30日</p>
          <p className="mt-1">60日を超えた投稿は自動的にアーカイブされます</p>
          <p className="mt-1">必要であれば再投稿をお願いします</p>
        </section>

        <Footer />
      </main>

      <div className="fixed right-0 bottom-0 left-0 border-t border-gray-200 bg-white/95 backdrop-blur">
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
            className="w-full rounded-full bg-[var(--accent-strong)] px-4 py-4 text-base font-semibold text-white shadow-[var(--accent-strong)]/30 shadow-lg transition hover:translate-y-[-1px] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "送信中..." : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostFormShell;
