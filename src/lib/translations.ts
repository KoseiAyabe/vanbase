/**
 * 汎用翻訳ユーティリティ
 * 様々なドメイン向けの日本語⇔英語変換機能を提供
 */

/**
 * 汎用的な辞書ベースの変換関数生成器
 */
function createBidirectionalTranslator<T extends Record<string, string>>(
  jaToEn: T,
  enToJa: Record<string, string>
) {
  return {
    toEnglish: (japanese: string): string => jaToEn[japanese] || japanese,
    toJapanese: (english: string): string => enToJa[english] || english,
    arrayToEnglish: (japaneseArray: string[]): string[] =>
      japaneseArray.map((item) => jaToEn[item] || item),
    arrayToJapanese: (englishArray: string[]): string[] =>
      englishArray.map((item) => enToJa[item] || item),
  };
}

// ============================================================
// 待遇・福利厚生（Benefits）の変換
// ============================================================

const BENEFITS_JA_TO_EN = {
  "チップあり": "tips",
  "まかないあり": "meal_included",
  "割引あり": "employee_discount",
  "制服支給あり": "uniform_provided",
  "柔軟なシフト": "flexible_shift",
  "ビザ援助あり": "visa_sponsorship",
  "駐車スペースあり": "parking",
  "Zone1圏内": "zone1_location",
} as const;

const BENEFITS_EN_TO_JA: Record<string, string> = {
  tips: "チップあり",
  meal_included: "まかないあり",
  employee_discount: "割引あり",
  uniform_provided: "制服支給あり",
  flexible_shift: "柔軟なシフト",
  visa_sponsorship: "ビザ援助あり",
  parking: "駐車スペースあり",
  zone1_location: "Zone1圏内",
};

const benefitsTranslator = createBidirectionalTranslator(
  BENEFITS_JA_TO_EN,
  BENEFITS_EN_TO_JA
);

/**
 * 待遇・福利厚生を日本語から英語に変換
 */
export const convertBenefitToEnglish = benefitsTranslator.toEnglish;

/**
 * 待遇・福利厚生を英語から日本語に変換
 */
export const convertBenefitToJapanese = benefitsTranslator.toJapanese;

/**
 * 待遇・福利厚生の配列を日本語から英語に変換
 */
export const convertBenefitsToEnglish = benefitsTranslator.arrayToEnglish;

/**
 * 待遇・福利厚生の配列を英語から日本語に変換
 */
export const convertBenefitsToJapanese = benefitsTranslator.arrayToJapanese;

// ============================================================
// 入居条件（Move-in Conditions）の変換
// ============================================================

const MOVE_IN_CONDITIONS_JA_TO_EN = {
  "内見可能": "viewing_available",
  "即入居可": "immediate_move_in",
  "男性限定": "male_only",
  "女性限定": "female_only",
  "日本人限定": "japanese_only",
  "禁煙": "no_smoking",
  "カップル可": "couples_ok",
  "ペット可": "pets_ok",
  "学生歓迎": "students_welcome",
  "ワーホリ歓迎": "working_holiday_welcome",
} as const;

const MOVE_IN_CONDITIONS_EN_TO_JA: Record<string, string> = {
  viewing_available: "内見可能",
  immediate_move_in: "即入居可",
  male_only: "男性限定",
  female_only: "女性限定",
  japanese_only: "日本人限定",
  no_smoking: "禁煙",
  couples_ok: "カップル可",
  pets_ok: "ペット可",
  students_welcome: "学生歓迎",
  working_holiday_welcome: "ワーホリ歓迎",
};

const moveInConditionsTranslator = createBidirectionalTranslator(
  MOVE_IN_CONDITIONS_JA_TO_EN,
  MOVE_IN_CONDITIONS_EN_TO_JA
);

/**
 * 契約期間の文字列を英語形式に変換
 * @param months 月数（文字列または数値）
 * @returns 英語形式の文字列（例: "minimum_period_2_month"）
 */
export function convertContractPeriodToEnglish(
  months: string | number
): string {
  const numMonths = typeof months === "string" ? parseInt(months, 10) : months;
  if (isNaN(numMonths) || numMonths < 1) {
    throw new Error("Invalid contract period");
  }
  return `minimum_period_${numMonths}_month`;
}

/**
 * 契約期間の英語形式を日本語に変換
 * @param englishValue 英語形式の文字列（例: "minimum_period_2_month"）
 * @returns 日本語の文字列（例: "契約期間2ヶ月以上"）
 */
export function convertContractPeriodToJapanese(englishValue: string): string {
  const match = englishValue.match(/^minimum_period_(\d+)_month$/);
  if (!match) {
    return englishValue;
  }
  const months = match[1];
  return `契約期間${months}ヶ月以上`;
}

/**
 * 単一の入居条件を日本語から英語に変換（契約期間対応）
 */
export function convertMoveInConditionToEnglish(
  japaneseCondition: string
): string {
  const contractPeriodMatch = japaneseCondition.match(/^契約期間(\d+)ヶ月以上$/);
  if (contractPeriodMatch) {
    const months = contractPeriodMatch[1];
    return convertContractPeriodToEnglish(months);
  }
  return moveInConditionsTranslator.toEnglish(japaneseCondition);
}

/**
 * 単一の入居条件を英語から日本語に変換（契約期間対応）
 */
export function convertMoveInConditionToJapanese(
  englishCondition: string
): string {
  if (
    englishCondition.startsWith("minimum_period_") &&
    englishCondition.endsWith("_month")
  ) {
    return convertContractPeriodToJapanese(englishCondition);
  }
  return moveInConditionsTranslator.toJapanese(englishCondition);
}

/**
 * 入居条件の配列を日本語から英語に変換（契約期間対応）
 */
export function convertMoveInConditionsToEnglish(
  japaneseConditions: string[]
): string[] {
  return japaneseConditions.map(convertMoveInConditionToEnglish);
}

/**
 * 入居条件の配列を英語から日本語に変換（契約期間対応）
 */
export function convertMoveInConditionsToJapanese(
  englishConditions: string[]
): string[] {
  return englishConditions.map(convertMoveInConditionToJapanese);
}

// ============================================================
// 設備（Amenities）の変換
// ============================================================

const AMENITIES_JA_TO_EN = {
  "家具付き": "furnished",
  "洗濯機・乾燥機": "washer_dryer",
  "SkyTrain駅近く": "skytrain_nearby",
  "バス停近く": "bus_stop_nearby",
  "WiFi込み": "wifi_included",
  "水道代込み": "utilities_included",
  "セキュリティ完備": "security",
  "駐車スペースあり": "parking",
  "専用バスルーム": "private_bathroom",
  "プール付き": "pool",
  "ジム付き": "gym",
  "ジャグジー付き": "jacuzzi",
  "お米フリー": "rice_free",
  "日用品フリー": "daily_necessities_free",
} as const;

const AMENITIES_EN_TO_JA: Record<string, string> = {
  furnished: "家具付き",
  washer_dryer: "洗濯機・乾燥機",
  skytrain_nearby: "SkyTrain駅近く",
  bus_stop_nearby: "バス停近く",
  wifi_included: "WiFi込み",
  utilities_included: "水道代込み",
  security: "セキュリティ完備",
  parking: "駐車スペースあり",
  private_bathroom: "専用バスルーム",
  pool: "プール付き",
  gym: "ジム付き",
  jacuzzi: "ジャグジー付き",
  rice_free: "お米フリー",
  daily_necessities_free: "日用品フリー",
};

const amenitiesTranslator = createBidirectionalTranslator(
  AMENITIES_JA_TO_EN,
  AMENITIES_EN_TO_JA
);

/**
 * 設備を日本語から英語に変換
 */
export const convertAmenityToEnglish = amenitiesTranslator.toEnglish;

/**
 * 設備を英語から日本語に変換
 */
export const convertAmenityToJapanese = amenitiesTranslator.toJapanese;

/**
 * 設備の配列を日本語から英語に変換
 */
export const convertAmenitiesToEnglish = amenitiesTranslator.arrayToEnglish;

/**
 * 設備の配列を英語から日本語に変換
 */
export const convertAmenitiesToJapanese = amenitiesTranslator.arrayToJapanese;

// ============================================================
// 部屋タイプ（Room Types）の変換
// ============================================================

const ROOM_TYPES_JA_TO_EN = {
  "スタジオ": "studio",
  "1ベッドルーム": "one_bedroom",
  "1LDK": "one_ldk",
  "2LDK": "two_ldk",
  "一軒家": "house",
  "リビングルームシェア": "living_room_share",
  "マスタールーム": "master_room",
  "セカンドルーム": "second_room",
  "ソラリウム": "solarium",
  "デン": "den",
  "ベースメント": "basement",
  "その他": "other",
} as const;

const ROOM_TYPES_EN_TO_JA: Record<string, string> = {
  studio: "スタジオ",
  one_bedroom: "1ベッドルーム",
  one_ldk: "1LDK",
  two_ldk: "2LDK",
  house: "一軒家",
  living_room_share: "リビングルームシェア",
  master_room: "マスタールーム",
  second_room: "セカンドルーム",
  solarium: "ソラリウム",
  den: "デン",
  basement: "ベースメント",
  other: "その他",
};

const roomTypeTranslator = createBidirectionalTranslator(
  ROOM_TYPES_JA_TO_EN,
  ROOM_TYPES_EN_TO_JA
);

/**
 * 部屋タイプを日本語から英語に変換
 */
export const convertRoomTypeToEnglish = roomTypeTranslator.toEnglish;

/**
 * 部屋タイプを英語から日本語に変換
 */
export const convertRoomTypeToJapanese = roomTypeTranslator.toJapanese;

// ============================================================
// エリア（Areas）の変換
// ============================================================

const AREAS_JA_TO_EN = {
  "ダウンタウン": "downtown",
  "キツラノ": "kitsilano",
  "バンクーバーウエストサイド": "vancouver_west_side",
  "イーストバンクーバー": "east_vancouver",
  "ノースバンクーバー": "north_vancouver",
  "ウェストバンクーバー": "west_vancouver",
  "バーナビー": "burnaby",
  "リッチモンド": "richmond",
  "ニューウエストミニスター": "new_westminster",
  "サレー": "surrey",
  "その他": "other",
} as const;

const AREAS_EN_TO_JA: Record<string, string> = {
  downtown: "ダウンタウン",
  kitsilano: "キツラノ",
  vancouver_west_side: "バンクーバーウエストサイド",
  east_vancouver: "イーストバンクーバー",
  north_vancouver: "ノースバンクーバー",
  west_vancouver: "ウェストバンクーバー",
  burnaby: "バーナビー",
  richmond: "リッチモンド",
  new_westminster: "ニューウエストミニスター",
  surrey: "サレー",
  other: "その他",
};

const areasTranslator = createBidirectionalTranslator(
  AREAS_JA_TO_EN,
  AREAS_EN_TO_JA
);

/**
 * エリアを日本語から英語に変換
 */
export const convertAreaToEnglish = areasTranslator.toEnglish;

/**
 * エリアを英語から日本語に変換
 */
export const convertAreaToJapanese = areasTranslator.toJapanese;

// ============================================================
// 勤務形態（Work Types）の変換
// ============================================================

const WORK_TYPES_JA_TO_EN = {
  正社員: "full_time_employee",
  契約社員: "contract_employee",
  フルタイム: "full_time",
  パートタイム: "part_time",
  "カジュアル（不定期・シフト制）": "casual_shift",
  "その他（詳細説明欄に記載）": "other",
} as const;

const WORK_TYPES_EN_TO_JA: Record<string, string> = {
  full_time_employee: "正社員",
  contract_employee: "契約社員",
  full_time: "フルタイム",
  part_time: "パートタイム",
  casual_shift: "カジュアル（不定期・シフト制）",
  other: "その他（詳細説明欄に記載）",
};

const workTypesTranslator = createBidirectionalTranslator(
  WORK_TYPES_JA_TO_EN,
  WORK_TYPES_EN_TO_JA
);

/**
 * 勤務形態を日本語から英語に変換
 */
export const convertWorkTypeToEnglish = workTypesTranslator.toEnglish;

/**
 * 勤務形態を英語から日本語に変換
 */
export const convertWorkTypeToJapanese = workTypesTranslator.toJapanese;

// ============================================================
// 商品の状態（Market Conditions）の変換
// ============================================================

const MARKET_CONDITIONS_JA_TO_EN = {
  "新品・未使用": "new",
  "未使用に近い": "like_new",
  "目立った傷や汚れなし": "good",
  "やや傷や汚れあり": "fair",
  "傷や汚れあり": "poor",
} as const;

const MARKET_CONDITIONS_EN_TO_JA: Record<string, string> = {
  new: "新品・未使用",
  like_new: "未使用に近い",
  good: "目立った傷や汚れなし",
  fair: "やや傷や汚れあり",
  poor: "傷や汚れあり",
};

const marketConditionsTranslator = createBidirectionalTranslator(
  MARKET_CONDITIONS_JA_TO_EN,
  MARKET_CONDITIONS_EN_TO_JA
);

/**
 * 商品状態を日本語から英語に変換
 */
export const convertMarketConditionToEnglish =
  marketConditionsTranslator.toEnglish;

/**
 * 商品状態を英語から日本語に変換
 */
export const convertMarketConditionToJapanese =
  marketConditionsTranslator.toJapanese;

// ============================================================
// 各カテゴリの選択肢リスト（UI表示用）
// ============================================================

export const moveInConditionOptions = [
  "内見可能",
  "即入居可",
  "男性限定",
  "女性限定",
  "日本人限定",
  "禁煙",
  "カップル可",
  "ペット可",
  "学生歓迎",
  "ワーホリ歓迎",
];

export const amenityOptions = [
  "家具付き",
  "洗濯機・乾燥機",
  "SkyTrain駅近く",
  "バス停近く",
  "WiFi込み",
  "水道代込み",
  "セキュリティ完備",
  "駐車スペースあり",
  "専用バスルーム",
  "プール付き",
  "ジム付き",
  "ジャグジー付き",
  "お米フリー",
  "日用品フリー",
];

export const roomTypeOptions = [
  "スタジオ",
  "1ベッドルーム",
  "1LDK",
  "2LDK",
  "一軒家",
  "リビングルームシェア",
  "マスタールーム",
  "セカンドルーム",
  "ソラリウム",
  "デン",
  "ベースメント",
  "その他",
];

export const benefitOptions = [
  "チップあり",
  "まかないあり",
  "割引あり",
  "制服支給あり",
  "柔軟なシフト",
  "ビザ援助あり",
  "駐車スペースあり",
  "Zone1圏内",
];

export const workTypeOptions = [
  "正社員",
  "契約社員",
  "フルタイム",
  "パートタイム",
  "カジュアル（不定期・シフト制）",
  "その他（詳細説明欄に記載）",
];

export const marketConditionOptions = [
  "新品・未使用",
  "未使用に近い",
  "目立った傷や汚れなし",
  "やや傷や汚れあり",
  "傷や汚れあり",
];
