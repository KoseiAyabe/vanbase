"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PostFormLoader from "@/components/PostFormLoader";
import {
  AmountInput,
  Checkbox,
  CheckboxGroup,
  FormField,
  inputClass,
  SelectInput,
} from "@/components/PostFormFields";
import PostFormShell from "@/components/PostFormShell";
import { getTodayDateString } from "@/lib/formatters";
import { imageItemsFromRecord } from "@/lib/postForm";
import {
  emptyRentForm,
  rentFormFromRecord,
  toRentPayload,
  validateRentForm,
  type RentFormValues,
} from "@/lib/rentForm";
import { afterSaveHref, ownPostHref } from "@/lib/postStatus";
import { savePost } from "@/lib/savePost";
import type { RentPostRecord } from "@/lib/supabase/types";
import {
  AMENITY_OPTIONS,
  AREA_OPTIONS,
  MOVE_IN_CONDITION_OPTIONS,
  ROOM_TYPE_OPTIONS,
} from "@/lib/translations";

// New rent post, or the edit form when slug is given
export default function RentPostForm({ slug }: { slug?: string }) {
  return (
    <PostFormLoader<RentPostRecord> slug={slug}>
      {(post) => <RentForm post={post} />}
    </PostFormLoader>
  );
}

function RentForm({ post }: { post: RentPostRecord | null }) {
  const router = useRouter();
  const today = getTodayDateString();
  const loaded = post ? rentFormFromRecord(post) : null;
  const [values, setValues] = useState<RentFormValues>(
    loaded?.values ?? emptyRentForm(today),
  );

  const set =
    <K extends keyof RentFormValues>(key: K) =>
    (value: RentFormValues[K]) =>
      setValues((current) => ({ ...current, [key]: value }));

  return (
    <PostFormShell
      title={post ? "賃貸の編集" : "賃貸の新規投稿"}
      backHref={post ? ownPostHref("rent", post) : "/"}
      submitLabel={post ? "更新する" : "投稿する"}
      initialImages={post ? imageItemsFromRecord(post.post_images) : []}
      initialContact={loaded?.contact}
      validateFields={() => validateRentForm(values)}
      onSubmit={async (images, contact) => {
        const savedSlug = await savePost(
          "rent",
          toRentPayload(values, contact),
          images,
          post ?? undefined,
        );
        router.push(afterSaveHref("rent", savedSlug, post));
      }}
    >
      {({ errors, isLocked }) => (
        <>
          <FormField label="タイトル" required error={errors.title}>
            <input
              value={values.title}
              onChange={(e) => set("title")(e.target.value)}
              className={inputClass(Boolean(errors.title))}
              placeholder="例：バンクーバー中心部のコンドミニアム"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="部屋の種類" required error={errors.roomType}>
            <SelectInput
              value={values.roomType}
              options={ROOM_TYPE_OPTIONS}
              onChange={set("roomType")}
              hasError={Boolean(errors.roomType)}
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

          <FormField
            label="住所"
            required
            note="必須・ざっくりでOK"
            error={errors.address}
          >
            <input
              value={values.address}
              onChange={(e) => set("address")(e.target.value)}
              className={inputClass(Boolean(errors.address))}
              placeholder="例：イエールタウン近辺"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="アクセス">
            <input
              value={values.access}
              onChange={(e) => set("access")(e.target.value)}
              className={inputClass()}
              placeholder="例：Yaletown stationまで徒歩6分"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="家賃" required error={errors.rent}>
            <AmountInput
              value={values.rent}
              onChange={set("rent")}
              placeholder="1000"
              hasError={Boolean(errors.rent)}
              disabled={isLocked}
            />
          </FormField>

          <FormField label="デポジット" required error={errors.deposit}>
            <AmountInput
              value={values.deposit}
              onChange={set("deposit")}
              placeholder="500"
              hasError={Boolean(errors.deposit)}
              disabled={isLocked}
            />
          </FormField>

          <FormField
            label="最短入居日"
            required
            error={errors.earliestMoveInDate}
          >
            <input
              type="date"
              value={values.earliestMoveInDate}
              onChange={(e) => set("earliestMoveInDate")(e.target.value)}
              min={today}
              className={inputClass(Boolean(errors.earliestMoveInDate))}
              disabled={isLocked}
            />
          </FormField>

          <FormField label="入居条件" error={errors.contractMonths}>
            <CheckboxGroup
              options={MOVE_IN_CONDITION_OPTIONS}
              selected={values.moveInConditions}
              onChange={set("moveInConditions")}
              disabled={isLocked}
            >
              <Checkbox
                label="契約期間"
                checked={values.hasContractPeriod}
                onChange={(checked) =>
                  setValues((current) => ({
                    ...current,
                    hasContractPeriod: checked,
                    contractMonths: checked ? current.contractMonths : "",
                  }))
                }
                disabled={isLocked}
              />
            </CheckboxGroup>
            {values.hasContractPeriod && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  value={values.contractMonths}
                  onChange={(e) => set("contractMonths")(e.target.value)}
                  placeholder="2"
                  className={inputClass(Boolean(errors.contractMonths), true)}
                  disabled={isLocked}
                />
                <span className="text-sm text-gray-800">ヶ月以上</span>
              </div>
            )}
          </FormField>

          <FormField label="設備">
            <CheckboxGroup
              options={AMENITY_OPTIONS}
              selected={values.amenities}
              onChange={set("amenities")}
              disabled={isLocked}
            />
          </FormField>

          <FormField label="詳細情報">
            <textarea
              rows={3}
              value={values.description}
              onChange={(e) => set("description")(e.target.value)}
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
