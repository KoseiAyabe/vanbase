"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PostFormLoader from "@/components/PostFormLoader";
import {
  AmountInput,
  FormField,
  inputClass,
  SelectInput,
} from "@/components/PostFormFields";
import PostFormShell from "@/components/PostFormShell";
import {
  emptyMarketForm,
  marketFormFromRecord,
  toMarketPayload,
  validateMarketForm,
  type MarketFormValues,
} from "@/lib/marketForm";
import { imageItemsFromRecord } from "@/lib/postForm";
import { afterSaveHref, ownPostHref } from "@/lib/postStatus";
import { savePost } from "@/lib/savePost";
import type { MarketPostRecord } from "@/lib/supabase/types";
import { AREA_OPTIONS, MARKET_CONDITION_OPTIONS } from "@/lib/translations";

// New market post, or the edit form when slug is given
export default function MarketPostForm({ slug }: { slug?: string }) {
  return (
    <PostFormLoader<MarketPostRecord> slug={slug}>
      {(post) => <MarketForm post={post} />}
    </PostFormLoader>
  );
}

function MarketForm({ post }: { post: MarketPostRecord | null }) {
  const router = useRouter();
  const loaded = post ? marketFormFromRecord(post) : null;
  const [values, setValues] = useState<MarketFormValues>(
    loaded?.values ?? emptyMarketForm(),
  );

  const set =
    <K extends keyof MarketFormValues>(key: K) =>
    (value: MarketFormValues[K]) =>
      setValues((current) => ({ ...current, [key]: value }));

  return (
    <PostFormShell
      title={post ? "出品の編集" : "出品の新規投稿"}
      backHref={post ? ownPostHref("market", post) : "/market"}
      submitLabel={post ? "更新する" : "投稿する"}
      initialImages={post ? imageItemsFromRecord(post.post_images) : []}
      initialContact={loaded?.contact}
      validateFields={() => validateMarketForm(values)}
      onSubmit={async (images, contact) => {
        const savedSlug = await savePost(
          "market",
          toMarketPayload(values, contact),
          images,
          post ?? undefined,
        );
        router.push(afterSaveHref("market", savedSlug, post));
      }}
    >
      {({ errors, isLocked }) => (
        <>
          <FormField label="タイトル" required error={errors.title}>
            <input
              value={values.title}
              onChange={(e) => set("title")(e.target.value)}
              className={inputClass(Boolean(errors.title))}
              placeholder="商品名を入力してください"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="金額" required error={errors.price}>
            <AmountInput
              value={values.price}
              onChange={set("price")}
              placeholder="10"
              hasError={Boolean(errors.price)}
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

          <FormField label="商品の状態" required error={errors.condition}>
            <SelectInput
              value={values.condition}
              options={MARKET_CONDITION_OPTIONS}
              onChange={set("condition")}
              hasError={Boolean(errors.condition)}
              disabled={isLocked}
            />
          </FormField>

          <FormField label="受け渡し方法" required error={errors.handoffMethod}>
            <textarea
              rows={3}
              value={values.handoffMethod}
              onChange={(e) => set("handoffMethod")(e.target.value)}
              className={inputClass(Boolean(errors.handoffMethod))}
              placeholder="例：配送可能・直接の受け渡しのみなど"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="商品の説明" required error={errors.description}>
            <textarea
              rows={3}
              value={values.description}
              onChange={(e) => set("description")(e.target.value)}
              className={inputClass(Boolean(errors.description))}
              placeholder="例：商品の状態、使用期間、付属品など"
              disabled={isLocked}
            />
          </FormField>

          <FormField label="その他">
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
