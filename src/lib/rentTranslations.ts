/**
 * 入居条件と設備の日本語⇔英語変換ユーティリティ
 */

// 入居条件の変換辞書（日本語 → 英語）
const MOVE_IN_CONDITIONS_JA_TO_EN: Record<string, string> = {
  "男性限定": "male_only",
  "女性限定": "female_only",
  "日本人限定": "japanese_only",
  "禁煙": "no_smoking",
};

// 入居条件の変換辞書（英語 → 日本語）
const MOVE_IN_CONDITIONS_EN_TO_JA: Record<string, string> = {
  male_only: "男性限定",
  female_only: "女性限定",
  japanese_only: "日本人限定",
  no_smoking: "禁煙",
};

// 設備の変換辞書（日本語 → 英語）
const AMENITIES_JA_TO_EN: Record<string, string> = {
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
};

// 設備の変換辞書（英語 → 日本語）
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

/**
 * 契約期間の文字列を英語形式に変換
 * @param months 月数（文字列または数値）
 * @returns 英語形式の文字列（例: "minimum_period_2_month"）
 */
export function convertContractPeriodToEnglish(months: string | number): string {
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
    return englishValue; // マッチしない場合はそのまま返す
  }
  const months = match[1];
  return `契約期間${months}ヶ月以上`;
}

/**
 * 入居条件の配列を日本語から英語に変換
 * @param japaneseConditions 日本語の入居条件の配列
 * @returns 英語の入居条件の配列
 */
export function convertMoveInConditionsToEnglish(
  japaneseConditions: string[]
): string[] {
  return japaneseConditions.map((condition) => {
    // 契約期間のパターンをチェック
    const contractPeriodMatch = condition.match(/^契約期間(\d+)ヶ月以上$/);
    if (contractPeriodMatch) {
      const months = contractPeriodMatch[1];
      return convertContractPeriodToEnglish(months);
    }
    // 通常の条件を変換
    return MOVE_IN_CONDITIONS_JA_TO_EN[condition] || condition;
  });
}

/**
 * 入居条件の配列を英語から日本語に変換
 * @param englishConditions 英語の入居条件の配列
 * @returns 日本語の入居条件の配列
 */
export function convertMoveInConditionsToJapanese(
  englishConditions: string[]
): string[] {
  return englishConditions.map((condition) => {
    // 契約期間のパターンをチェック
    if (condition.startsWith("minimum_period_") && condition.endsWith("_month")) {
      return convertContractPeriodToJapanese(condition);
    }
    // 通常の条件を変換
    return MOVE_IN_CONDITIONS_EN_TO_JA[condition] || condition;
  });
}

/**
 * 設備の配列を日本語から英語に変換
 * @param japaneseAmenities 日本語の設備の配列
 * @returns 英語の設備の配列
 */
export function convertAmenitiesToEnglish(
  japaneseAmenities: string[]
): string[] {
  return japaneseAmenities.map(
    (amenity) => AMENITIES_JA_TO_EN[amenity] || amenity
  );
}

/**
 * 設備の配列を英語から日本語に変換
 * @param englishAmenities 英語の設備の配列
 * @returns 日本語の設備の配列
 */
export function convertAmenitiesToJapanese(
  englishAmenities: string[]
): string[] {
  return englishAmenities.map(
    (amenity) => AMENITIES_EN_TO_JA[amenity] || amenity
  );
}

/**
 * 単一の入居条件を日本語から英語に変換
 * @param japaneseCondition 日本語の入居条件
 * @returns 英語の入居条件
 */
export function convertMoveInConditionToEnglish(
  japaneseCondition: string
): string {
  const contractPeriodMatch = japaneseCondition.match(/^契約期間(\d+)ヶ月以上$/);
  if (contractPeriodMatch) {
    const months = contractPeriodMatch[1];
    return convertContractPeriodToEnglish(months);
  }
  return MOVE_IN_CONDITIONS_JA_TO_EN[japaneseCondition] || japaneseCondition;
}

/**
 * 単一の入居条件を英語から日本語に変換
 * @param englishCondition 英語の入居条件
 * @returns 日本語の入居条件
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
  return MOVE_IN_CONDITIONS_EN_TO_JA[englishCondition] || englishCondition;
}

/**
 * 単一の設備を日本語から英語に変換
 * @param japaneseAmenity 日本語の設備
 * @returns 英語の設備
 */
export function convertAmenityToEnglish(japaneseAmenity: string): string {
  return AMENITIES_JA_TO_EN[japaneseAmenity] || japaneseAmenity;
}

/**
 * 単一の設備を英語から日本語に変換
 * @param englishAmenity 英語の設備
 * @returns 日本語の設備
 */
export function convertAmenityToJapanese(englishAmenity: string): string {
  return AMENITIES_EN_TO_JA[englishAmenity] || englishAmenity;
}

