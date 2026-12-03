"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PostFormLoader from "@/components/PostFormLoader";
import {
  AmountInput,
  CheckboxGroup,
  FormField,
  inputClass,
  SelectInput,
} from "@/components/PostFormFields";
import PostFormShell from "@/components/PostFormShell";
import { getTodayDateString } from "@/lib/formatters";
import {
  emptyJobForm,
  jobFormFromRecord,
  toJobPayload,
  validateJobForm,
  type JobFormValues,
} from "@/lib/jobForm";
import { imageItemsFromRecord } from "@/lib/postForm";
import { afterSaveHref, ownPostHref } from "@/lib/postStatus";
import { savePost } from "@/lib/savePost";
import type { JobPostRecord } from "@/lib/supabase/types";
import {
  AREA_OPTIONS,
  BENEFIT_OPTIONS,
  WORK_TYPE_OPTIONS,
} from "@/lib/translations";

// New job post, or the edit form when slug is given
export default function JobPostForm({ slug }: { slug?: string }) {
  return (
    <PostFormLoader<JobPostRecord> slug={slug}>
      {(post) => <JobForm post={post} />}
    </PostFormLoader>
  );
}

function JobForm({ post }: { post: JobPostRecord | null }) {
  const router = useRouter();
  const today = getTodayDateString();
  const loaded = post ? jobFormFromRecord(post) : null;
  const [values, setValues] = useState<JobFormValues>(
    loaded?.values ?? emptyJobForm(),
  );

  const set =
    <K extends keyof JobFormValues>(key: K) =>
    (value: JobFormValues[K]) =>
      setValues((current) => ({ ...current, [key]: value }));

  return (
    <PostFormShell
      title={post ? "仕事の編集" : "仕事の新規投稿"}
      backHref={post ? ownPostHref("job", post) : "/job"}
      submitLabel={post ? "更新する" : "投稿する"}
      initialImages={post ? imageItemsFromRecord(post.post_images) : []}
      initialContact={loaded?.contact}
      validateFields={() => validateJobForm(values)}
      onSubmit={async (images, contact) => {
        const savedSlug = await savePost(
          "job",
          toJobPayload(values, contact),
          images,
          post ?? undefined,
        );
        router.push(afterSaveHref("job", savedSlug, post));
      }}
    >
      {({ errors, isLocked }) => (
        <>
          <FormField label="タイトル" required error={errors.title}>
            <input
              value={values.title}
              onChange={(e) => set("title")(e.target.value)}
              className={inputClass(Boolean(errors.title))}
              placeholder="例：日本語対応可能なキッチンスタッフ募集"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="お店の名前" required error={errors.storeName}>
            <input
              value={values.storeName}
              onChange={(e) => set("storeName")(e.target.value)}
              className={inputClass(Boolean(errors.storeName))}
              placeholder="例：ABC Japanese restaurant"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="エリア" required error={errors.area}>
            <SelectInput
              value={values.area}
              options={AREA_OPTIONS}
              onChange={set("area")}
              hasError={Boolean(errors.area)}
              disabled={isLocked}
            />
          </FormField>

          <FormField label="勤務地" required error={errors.address}>
            <input
              value={values.address}
              onChange={(e) => set("address")(e.target.value)}
              className={inputClass(Boolean(errors.address))}
              placeholder="例：住所や最寄りの情報"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="アクセス">
            <input
              value={values.access}
              onChange={(e) => set("access")(e.target.value)}
              className={inputClass()}
              placeholder="例：バス停・Skytrainの駅など"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="時給" required error={errors.wage}>
            <AmountInput
              value={values.wage}
              onChange={set("wage")}
              placeholder="17.85"
              hasError={Boolean(errors.wage)}
              disabled={isLocked}
            />
          </FormField>

          <FormField label="勤務形態" required error={errors.workType}>
            <SelectInput
              value={values.workType}
              options={WORK_TYPE_OPTIONS}
              onChange={set("workType")}
              hasError={Boolean(errors.workType)}
              disabled={isLocked}
            />
          </FormField>

          <FormField label="仕事内容" required error={errors.jobDescription}>
            <textarea
              rows={3}
              value={values.jobDescription}
              onChange={(e) => set("jobDescription")(e.target.value)}
              className={inputClass(Boolean(errors.jobDescription))}
              placeholder="例：キッチン（調理補助、ドリンク、ディッシュウォッシュなど）"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="応募条件">
            <textarea
              rows={3}
              value={values.requirements}
              onChange={(e) => set("requirements")(e.target.value)}
              className={inputClass()}
              placeholder="例：英語レベル、ビザの期間、経験有無など"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="仕事開始予定日">
            <input
              type="date"
              value={values.startTiming}
              onChange={(e) => set("startTiming")(e.target.value)}
              min={today}
              className={inputClass()}
              disabled={isLocked}
            />
          </FormField>

          <FormField label="待遇・福利厚生">
            <CheckboxGroup
              options={BENEFIT_OPTIONS}
              selected={values.benefits}
              onChange={set("benefits")}
              disabled={isLocked}
            />
          </FormField>

          <FormField label="詳細情報">
            <textarea
              rows={3}
              value={values.extraNote}
              onChange={(e) => set("extraNote")(e.target.value)}
              className={inputClass()}
              placeholder="追加の情報があれば記入してください"
              disabled={isLocked}
            />
          </FormField>
        </>
      )}
    </PostFormShell>
  );
}
