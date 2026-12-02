/**
 * The rent post form: its values, validation, and the mapping from a stored post (edit page)
 * and to the create_rent_post / update_rent_post RPCs.
 */

import {
  contactFromColumns,
  parseAmount,
  toContactColumns,
  type ContactMethods,
  type FormErrors,
} from "@/lib/postForm";
import type { RentPostRecord } from "@/lib/supabase/types";
import {
  convertAmenitiesToEnglish,
  convertAmenitiesToJapanese,
  convertAreaToEnglish,
  convertAreaToJapanese,
  convertContractPeriodToEnglish,
  convertMoveInConditionsToEnglish,
  convertMoveInConditionToJapanese,
  convertRoomTypeToEnglish,
  convertRoomTypeToJapanese,
} from "@/lib/translations";

// Values as typed in the form; select and checkbox values are the Japanese labels
export type RentFormValues = {
  title: string;
  roomType: string;
  area: string;
  address: string;
  access: string;
  rent: string;
  deposit: string;
  earliestMoveInDate: string;
  hasContractPeriod: boolean;
  contractMonths: string;
  moveInConditions: string[];
  amenities: string[];
  description: string;
};

export function emptyRentForm(today: string): RentFormValues {
  return {
    title: "",
    roomType: "",
    area: "",
    address: "",
    access: "",
    rent: "",
    deposit: "",
    earliestMoveInDate: today,
    hasContractPeriod: false,
    contractMonths: "",
    moveInConditions: [],
    amenities: [],
    description: "",
  };
}

const CONTRACT_PERIOD = /^minimum_period_(\d+)_month$/;

export function rentFormFromRecord(record: RentPostRecord): {
  values: RentFormValues;
  contact: ContactMethods;
} {
  const details = record.rent_details;
  const conditions = details?.move_in_conditions ?? [];
  // The minimum contract period is stored among the move-in conditions
  const contractMonths =
    conditions
      .map((value) => value.match(CONTRACT_PERIOD)?.[1])
      .find(Boolean) ?? "";

  return {
    values: {
      title: record.title,
      roomType: details ? convertRoomTypeToJapanese(details.room_type) : "",
      area: convertAreaToJapanese(record.area),
      address: details?.address_rough ?? "",
      access: details?.access ?? "",
      rent: String(record.money),
      deposit: String(details?.deposit ?? 0),
      earliestMoveInDate: details?.available_from?.slice(0, 10) ?? "",
      hasContractPeriod: contractMonths !== "",
      contractMonths,
      moveInConditions: conditions
        .filter((value) => !CONTRACT_PERIOD.test(value))
        .map(convertMoveInConditionToJapanese),
      amenities: convertAmenitiesToJapanese(details?.amenities ?? []),
      description: record.description ?? "",
    },
    contact: contactFromColumns(details),
  };
}

export function validateRentForm(values: RentFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.title.trim()) errors.title = "タイトルを入力してください。";
  if (!values.roomType) errors.roomType = "部屋の種類を選択してください。";
  if (!values.area) errors.area = "エリアを選択してください。";
  if (!values.address.trim()) errors.address = "住所を入力してください。";
  if (parseAmount(values.rent, { allowZero: false }) === null) {
    errors.rent = "家賃を正しく入力してください。";
  }
  if (parseAmount(values.deposit, { allowZero: true }) === null) {
    errors.deposit = "デポジットを正しく入力してください。";
  }
  if (!values.earliestMoveInDate) {
    errors.earliestMoveInDate = "最短入居日を入力してください。";
  }
  if (values.hasContractPeriod) {
    const months = Number(values.contractMonths);
    if (!values.contractMonths.trim()) {
      errors.contractMonths = "契約期間の月数を入力してください。";
    } else if (!Number.isInteger(months) || months < 1) {
      errors.contractMonths = "契約期間は1ヶ月以上で入力してください。";
    }
  }
  return errors;
}

/** Fields for the RPCs; call only after validateRentForm passes */
export function toRentPayload(values: RentFormValues, contact: ContactMethods) {
  const moveInConditions = convertMoveInConditionsToEnglish(
    values.moveInConditions,
  );
  if (values.hasContractPeriod) {
    moveInConditions.push(
      convertContractPeriodToEnglish(values.contractMonths),
    );
  }

  return {
    post: {
      title: values.title.trim(),
      area: convertAreaToEnglish(values.area),
      money: Number(values.rent),
      description: values.description.trim(),
    },
    details: {
      room_type: convertRoomTypeToEnglish(values.roomType),
      address_rough: values.address.trim(),
      access: values.access.trim() || null,
      deposit: Number(values.deposit),
      available_from: values.earliestMoveInDate,
      move_in_conditions: moveInConditions.length ? moveInConditions : null,
      amenities: values.amenities.length
        ? convertAmenitiesToEnglish(values.amenities)
        : null,
      ...toContactColumns(contact),
    },
  };
}
