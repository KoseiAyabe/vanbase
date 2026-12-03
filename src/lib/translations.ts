/**
 * Labels shown in the UI (Japanese) and the values stored in the database (English keys).
 * Each list is the single source for one field: the UI options, both directions of
 * conversion, and the order of the options all come from it.
 */

type Pairs = readonly (readonly [label: string, value: string])[];

function createDictionary(pairs: Pairs) {
  const toValue = new Map(pairs.map(([label, value]) => [label, value]));
  const toLabel = new Map(pairs.map(([label, value]) => [value, label]));

  // Unknown input passes through unchanged, so free text and old values still display
  const toEnglish = (label: string): string => toValue.get(label) ?? label;
  const toJapanese = (value: string): string => toLabel.get(value) ?? value;

  return {
    options: pairs.map(([label]) => label),
    values: pairs.map(([, value]) => value),
    toEnglish,
    toJapanese,
    arrayToEnglish: (labels: string[]) => labels.map(toEnglish),
    arrayToJapanese: (values: string[]) => values.map(toJapanese),
  };
}

// ============================================================
// Areas
// ============================================================

const areas = createDictionary([
  ["ダウンタウン", "downtown"],
  ["キツラノ", "kitsilano"],
  ["バンクーバーウエストサイド", "vancouver_west_side"],
  ["イーストバンクーバー", "east_vancouver"],
  ["ノースバンクーバー", "north_vancouver"],
  ["ウェストバンクーバー", "west_vancouver"],
  ["バーナビー", "burnaby"],
  ["リッチモンド", "richmond"],
  ["ニューウエストミニスター", "new_westminster"],
  ["サレー", "surrey"],
  ["その他", "other"],
]);

export const AREA_OPTIONS = areas.options;
// Stored area keys in the same order, used in the ?areas= filter of the list pages
export const AREA_VALUES = areas.values;
export const convertAreaToEnglish = areas.toEnglish;
export const convertAreaToJapanese = areas.toJapanese;

// ============================================================
// Rent: room types, move-in conditions, amenities
// ============================================================

const roomTypes = createDictionary([
  ["スタジオ", "studio"],
  ["1ベッドルーム", "one_bedroom"],
  ["1LDK", "one_ldk"],
  ["2LDK", "two_ldk"],
  ["一軒家", "house"],
  ["リビングルームシェア", "living_room_share"],
  ["マスタールーム", "master_room"],
  ["セカンドルーム", "second_room"],
  ["ソラリウム", "solarium"],
  ["デン", "den"],
  ["ベースメント", "basement"],
  ["その他", "other"],
]);

export const ROOM_TYPE_OPTIONS = roomTypes.options;
export const convertRoomTypeToEnglish = roomTypes.toEnglish;
export const convertRoomTypeToJapanese = roomTypes.toJapanese;

const moveInConditions = createDictionary([
  ["内見可能", "viewing_available"],
  ["即入居可", "immediate_move_in"],
  ["男性限定", "male_only"],
  ["女性限定", "female_only"],
  ["日本人限定", "japanese_only"],
  ["禁煙", "no_smoking"],
  ["カップル可", "couples_ok"],
  ["ペット可", "pets_ok"],
  ["学生歓迎", "students_welcome"],
  ["ワーホリ歓迎", "working_holiday_welcome"],
]);

export const MOVE_IN_CONDITION_OPTIONS = moveInConditions.options;

// The minimum contract period is stored as one of the move-in conditions,
// as "minimum_period_<months>_month" ("契約期間<months>ヶ月以上" in the UI)
const CONTRACT_PERIOD_VALUE = /^minimum_period_(\d+)_month$/;
const CONTRACT_PERIOD_LABEL = /^契約期間(\d+)ヶ月以上$/;

export function convertContractPeriodToEnglish(
  months: string | number,
): string {
  const numMonths = typeof months === "string" ? parseInt(months, 10) : months;
  if (isNaN(numMonths) || numMonths < 1) {
    throw new Error("Invalid contract period");
  }
  return `minimum_period_${numMonths}_month`;
}

export function convertContractPeriodToJapanese(value: string): string {
  const match = value.match(CONTRACT_PERIOD_VALUE);
  return match ? `契約期間${match[1]}ヶ月以上` : value;
}

export function convertMoveInConditionToEnglish(label: string): string {
  const match = label.match(CONTRACT_PERIOD_LABEL);
  return match
    ? convertContractPeriodToEnglish(match[1])
    : moveInConditions.toEnglish(label);
}

export function convertMoveInConditionToJapanese(value: string): string {
  return CONTRACT_PERIOD_VALUE.test(value)
    ? convertContractPeriodToJapanese(value)
    : moveInConditions.toJapanese(value);
}

export function convertMoveInConditionsToEnglish(labels: string[]): string[] {
  return labels.map(convertMoveInConditionToEnglish);
}

export function convertMoveInConditionsToJapanese(values: string[]): string[] {
  return values.map(convertMoveInConditionToJapanese);
}

const amenities = createDictionary([
  ["家具付き", "furnished"],
  ["洗濯機・乾燥機", "washer_dryer"],
  ["SkyTrain駅近く", "skytrain_nearby"],
  ["バス停近く", "bus_stop_nearby"],
  ["WiFi込み", "wifi_included"],
  ["水道代込み", "utilities_included"],
  ["セキュリティ完備", "security"],
  ["駐車スペースあり", "parking"],
  ["専用バスルーム", "private_bathroom"],
  ["プール付き", "pool"],
  ["ジム付き", "gym"],
  ["ジャグジー付き", "jacuzzi"],
  ["お米フリー", "rice_free"],
  ["日用品フリー", "daily_necessities_free"],
]);

export const AMENITY_OPTIONS = amenities.options;
export const convertAmenityToEnglish = amenities.toEnglish;
export const convertAmenityToJapanese = amenities.toJapanese;
export const convertAmenitiesToEnglish = amenities.arrayToEnglish;
export const convertAmenitiesToJapanese = amenities.arrayToJapanese;

// ============================================================
// Job: work types, benefits
// ============================================================

const workTypes = createDictionary([
  ["正社員", "full_time_employee"],
  ["契約社員", "contract_employee"],
  ["フルタイム", "full_time"],
  ["パートタイム", "part_time"],
  ["カジュアル（不定期・シフト制）", "casual_shift"],
  ["その他（詳細説明欄に記載）", "other"],
]);

export const WORK_TYPE_OPTIONS = workTypes.options;
export const convertWorkTypeToEnglish = workTypes.toEnglish;
export const convertWorkTypeToJapanese = workTypes.toJapanese;

const benefits = createDictionary([
  ["チップあり", "tips"],
  ["まかないあり", "meal_included"],
  ["割引あり", "employee_discount"],
  ["制服支給あり", "uniform_provided"],
  ["柔軟なシフト", "flexible_shift"],
  ["ビザ援助あり", "visa_sponsorship"],
  ["駐車スペースあり", "parking"],
  ["Zone1圏内", "zone1_location"],
]);

export const BENEFIT_OPTIONS = benefits.options;
export const convertBenefitToEnglish = benefits.toEnglish;
export const convertBenefitToJapanese = benefits.toJapanese;
export const convertBenefitsToEnglish = benefits.arrayToEnglish;
export const convertBenefitsToJapanese = benefits.arrayToJapanese;

// ============================================================
// Market: item condition (the market_condition enum in the database)
// ============================================================

const marketConditions = createDictionary([
  ["新品・未使用", "new"],
  ["未使用に近い", "like_new"],
  ["目立った傷や汚れなし", "good"],
  ["やや傷や汚れあり", "fair"],
  ["傷や汚れあり", "poor"],
]);

export const MARKET_CONDITION_OPTIONS = marketConditions.options;
export const convertMarketConditionToEnglish = marketConditions.toEnglish;
export const convertMarketConditionToJapanese = marketConditions.toJapanese;
