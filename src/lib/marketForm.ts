/**
 * The market post form: its values, validation, and the mapping from a stored post (edit page)
 * and to the create_market_post / update_market_post RPCs.
 */

import {
  contactFromColumns,
  parseAmount,
  toContactColumns,
  type ContactMethods,
  type FormErrors,
} from "@/lib/postForm";
import type { MarketPostRecord } from "@/lib/supabase/types";
import {
  convertAreaToEnglish,
  convertAreaToJapanese,
  convertMarketConditionToEnglish,
  convertMarketConditionToJapanese,
} from "@/lib/translations";

// Values as typed in the form; select values are the Japanese labels
export type MarketFormValues = {
  title: string;
  price: string;
  area: string;
  condition: string;
  handoffMethod: string;
  description: string;
  extraNote: string;
};

export function emptyMarketForm(): MarketFormValues {
  return {
    title: "",
    price: "",
    area: "",
    condition: "",
    handoffMethod: "",
    description: "",
    extraNote: "",
  };
}

export function marketFormFromRecord(record: MarketPostRecord): {
  values: MarketFormValues;
  contact: ContactMethods;
} {
  const details = record.market_details;

  return {
    values: {
      title: record.title,
      price: String(record.money),
      area: convertAreaToJapanese(record.area),
      condition: details
        ? convertMarketConditionToJapanese(details.condition)
        : "",
      handoffMethod: details?.handoff_method ?? "",
      description: record.description ?? "",
      extraNote: details?.extra_note ?? "",
    },
    contact: contactFromColumns(details),
  };
}

export function validateMarketForm(values: MarketFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.title.trim()) errors.title = "タイトルを入力してください。";
  // Zero means the item is given away for free
  if (parseAmount(values.price, { allowZero: true }) === null) {
    errors.price = "金額を正しく入力してください。";
  }
  if (!values.area) errors.area = "エリアを選択してください。";
  if (!values.condition) errors.condition = "商品の状態を選択してください。";
  if (!values.handoffMethod.trim()) {
    errors.handoffMethod = "受け渡し方法を入力してください。";
  }
  if (!values.description.trim()) {
    errors.description = "商品の説明を入力してください。";
  }
  return errors;
}

/** Fields for the RPCs; call only after validateMarketForm passes */
export function toMarketPayload(
  values: MarketFormValues,
  contact: ContactMethods,
) {
  return {
    post: {
      title: values.title.trim(),
      area: convertAreaToEnglish(values.area),
      money: Number(values.price),
      description: values.description.trim(),
    },
    details: {
      condition: convertMarketConditionToEnglish(values.condition),
      handoff_method: values.handoffMethod.trim(),
      extra_note: values.extraNote.trim() || null,
      ...toContactColumns(contact),
    },
  };
}
