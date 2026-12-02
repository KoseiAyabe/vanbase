"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import Footer from "@/components/Footer";
import { Checkbox, FormField, inputClass } from "@/components/PostFormFields";
import PostImageUploader from "@/components/PostImageUploader";
import {
  EMPTY_CONTACT,
  validateContact,
  type ContactMethod,
  type ContactMethods,
  type FormErrors,
  type ImageItem,
} from "@/lib/postForm";

export type FieldState = {
  errors: FormErrors;
  isLocked: boolean;
};

type Props = {
  title: string;
  backHref: string;
  submitLabel: string;
  initialImages?: ImageItem[];
  initialContact?: ContactMethods;
  validateFields: () => FormErrors;
  // Receives the photos in display order and the contact details; throws with a message to show
  onSubmit: (images: ImageItem[], contact: ContactMethods) => Promise<void>;
  // The category's own fields
  children: (state: FieldState) => ReactNode;
};

const CONTACT_FIELDS: {
  key: keyof ContactMethods;
  label: string;
  type: string;
  placeholder: string;
}[] = [
  {
    key: "email",
    label: "メール",
    type: "email",
    placeholder: "例：example@email.com",
  },
  {
    key: "phone",
    label: "電話番号",
    type: "tel",
    placeholder: "例：604-123-4567",
  },
  {
    key: "line",
    label: "LINE ID",
    type: "text",
    placeholder: "例：line_id_123",
  },
];

// The parts every post form shares: photos, contact details, the submit bar and its messages
const PostFormShell = ({
  title,
  backHref,
  submitLabel,
  initialImages = [],
  initialContact = EMPTY_CONTACT,
  validateFields,
  onSubmit,
  children,
}: Props) => {
  const [images, setImages] = useState<ImageItem[]>(initialImages);
  const [contact, setContact] = useState<ContactMethods>(initialContact);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const updateContact = (key: keyof ContactMethods, method: ContactMethod) =>
    setContact({ ...contact, [key]: method });

  const handleSubmit = async () => {
    setSubmitError("");
    const allErrors = { ...validateFields(), ...validateContact(contact) };
    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      // On success the form navigates away, so it stays locked
      await onSubmit(images, contact);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "投稿の保存に失敗しました。",
      );
      setIsSubmitting(false);
    }
  };

  const isLocked = isSubmitting;
  const helperMessage =
    submitError ||
    (Object.keys(errors).length > 0 ? "必須項目を入力してください" : "");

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
          <p className="text-base font-semibold text-gray-900">{title}</p>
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
        <div className={isLocked ? "pointer-events-none opacity-60" : ""}>
          <PostImageUploader items={images} onChange={setImages} />
        </div>

        <section className="space-y-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          {children({ errors, isLocked })}

          <FormField
            label="連絡先"
            required
            note="必須・複数選択可"
            error={errors.contact}
          >
            <div className="space-y-3">
              {CONTACT_FIELDS.map(({ key, label, type, placeholder }) => (
                <div key={key} className="space-y-3">
                  <Checkbox
                    label={label}
                    checked={contact[key].checked}
                    // Unchecking clears the value so it is not sent
                    onChange={(checked) =>
                      updateContact(key, {
                        checked,
                        value: checked ? contact[key].value : "",
                      })
                    }
                    disabled={isLocked}
                  />
                  {contact[key].checked && (
                    <input
                      type={type}
                      inputMode={key === "phone" ? "tel" : undefined}
                      value={contact[key].value}
                      onChange={(event) =>
                        updateContact(key, {
                          checked: true,
                          value: event.target.value,
                        })
                      }
                      className={inputClass(Boolean(errors[key]))}
                      placeholder={placeholder}
                      disabled={isLocked}
                    />
                  )}
                  {errors[key] && (
                    <p className="text-sm text-red-500">{errors[key]}</p>
                  )}
                </div>
              ))}
            </div>
          </FormField>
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
            <p
              className={`mb-2 text-xs font-semibold ${
                submitError ? "text-red-500" : "text-[var(--accent-strong)]"
              }`}
            >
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
