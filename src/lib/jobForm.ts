/**
 * The job post form: its values, validation, and the mapping from a stored post (edit page)
 * and to the create_job_post / update_job_post RPCs.
 */

import {
  contactFromColumns,
  parseAmount,
  toContactColumns,
  type ContactMethods,
  type FormErrors,
} from "@/lib/postForm";
import type { JobPostRecord } from "@/lib/supabase/types";
import {
  convertAreaToEnglish,
  convertAreaToJapanese,
  convertBenefitsToEnglish,
  convertBenefitsToJapanese,
  convertWorkTypeToEnglish,
  convertWorkTypeToJapanese,
} from "@/lib/translations";

// Values as typed in the form; select and checkbox values are the Japanese labels
export type JobFormValues = {
  title: string;
  storeName: string;
  area: string;
  address: string;
  access: string;
  wage: string;
  workType: string;
  jobDescription: string;
  requirements: string;
  startTiming: string;
  benefits: string[];
  extraNote: string;
};

export function emptyJobForm(): JobFormValues {
  return {
    title: "",
    storeName: "",
    area: "",
    address: "",
    access: "",
    wage: "",
    workType: "",
    jobDescription: "",
    requirements: "",
    startTiming: "",
    benefits: [],
    extraNote: "",
  };
}

export function jobFormFromRecord(record: JobPostRecord): {
  values: JobFormValues;
  contact: ContactMethods;
} {
  const details = record.job_details;

  return {
    values: {
      title: record.title,
      storeName: details?.store_name ?? "",
      area: convertAreaToJapanese(record.area),
      address: details?.address ?? "",
      access: details?.access ?? "",
      wage: String(record.money),
      workType: details ? convertWorkTypeToJapanese(details.work_hours) : "",
      jobDescription: record.description ?? "",
      requirements: details?.requirements ?? "",
      startTiming: details?.start_timing?.slice(0, 10) ?? "",
      benefits: convertBenefitsToJapanese(details?.benefits ?? []),
      extraNote: details?.extra_note ?? "",
    },
    contact: contactFromColumns(details),
  };
}

export function validateJobForm(values: JobFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.title.trim()) errors.title = "タイトルを入力してください。";
  if (!values.storeName.trim()) {
    errors.storeName = "お店の名前を入力してください。";
  }
  if (!values.area) errors.area = "エリアを選択してください。";
  if (!values.address.trim()) errors.address = "勤務地を入力してください。";
  if (parseAmount(values.wage, { allowZero: false }) === null) {
    errors.wage = "時給を正しく入力してください。";
  }
  if (!values.workType) errors.workType = "勤務形態を選択してください。";
  if (!values.jobDescription.trim()) {
    errors.jobDescription = "仕事内容を入力してください。";
  }
  return errors;
}

/** Fields for the RPCs; call only after validateJobForm passes */
export function toJobPayload(values: JobFormValues, contact: ContactMethods) {
  return {
    post: {
      title: values.title.trim(),
      area: convertAreaToEnglish(values.area),
      money: Number(values.wage),
      description: values.jobDescription.trim(),
    },
    details: {
      store_name: values.storeName.trim(),
      address: values.address.trim(),
      access: values.access.trim() || null,
      work_hours: convertWorkTypeToEnglish(values.workType),
      requirements: values.requirements.trim() || null,
      start_timing: values.startTiming || null,
      benefits: values.benefits.length
        ? convertBenefitsToEnglish(values.benefits)
        : null,
      extra_note: values.extraNote.trim() || null,
      ...toContactColumns(contact),
    },
  };
}
