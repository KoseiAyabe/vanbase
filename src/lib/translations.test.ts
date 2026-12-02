import { describe, expect, it } from "vitest";
import { areaOptions } from "@/lib/mock/areas";
import {
  amenityOptions,
  benefitOptions,
  convertAmenitiesToEnglish,
  convertAmenitiesToJapanese,
  convertAmenityToEnglish,
  convertAmenityToJapanese,
  convertAreaToEnglish,
  convertAreaToJapanese,
  convertBenefitsToEnglish,
  convertBenefitsToJapanese,
  convertBenefitToEnglish,
  convertBenefitToJapanese,
  convertContractPeriodToEnglish,
  convertContractPeriodToJapanese,
  convertMarketConditionToEnglish,
  convertMarketConditionToJapanese,
  convertMoveInConditionsToEnglish,
  convertMoveInConditionsToJapanese,
  convertMoveInConditionToEnglish,
  convertMoveInConditionToJapanese,
  convertRoomTypeToEnglish,
  convertRoomTypeToJapanese,
  convertWorkTypeToEnglish,
  convertWorkTypeToJapanese,
  marketConditionOptions,
  moveInConditionOptions,
  roomTypeOptions,
  workTypeOptions,
} from "@/lib/translations";

// The English keys are the values stored in the database, so these pairs must not change.
// Each list is in the order the options appear in the UI.
const BENEFITS: [string, string][] = [
  ["チップあり", "tips"],
  ["まかないあり", "meal_included"],
  ["割引あり", "employee_discount"],
  ["制服支給あり", "uniform_provided"],
  ["柔軟なシフト", "flexible_shift"],
  ["ビザ援助あり", "visa_sponsorship"],
  ["駐車スペースあり", "parking"],
  ["Zone1圏内", "zone1_location"],
];

const MOVE_IN_CONDITIONS: [string, string][] = [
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
];

const AMENITIES: [string, string][] = [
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
];

const ROOM_TYPES: [string, string][] = [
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
];

const AREAS: [string, string][] = [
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
];

const WORK_TYPES: [string, string][] = [
  ["正社員", "full_time_employee"],
  ["契約社員", "contract_employee"],
  ["フルタイム", "full_time"],
  ["パートタイム", "part_time"],
  ["カジュアル（不定期・シフト制）", "casual_shift"],
  ["その他（詳細説明欄に記載）", "other"],
];

const MARKET_CONDITIONS: [string, string][] = [
  ["新品・未使用", "new"],
  ["未使用に近い", "like_new"],
  ["目立った傷や汚れなし", "good"],
  ["やや傷や汚れあり", "fair"],
  ["傷や汚れあり", "poor"],
];

type Dictionary = {
  name: string;
  pairs: [string, string][];
  options: readonly string[];
  toEnglish: (value: string) => string;
  toJapanese: (value: string) => string;
};

const DICTIONARIES: Dictionary[] = [
  {
    name: "benefits",
    pairs: BENEFITS,
    options: benefitOptions,
    toEnglish: convertBenefitToEnglish,
    toJapanese: convertBenefitToJapanese,
  },
  {
    name: "move-in conditions",
    pairs: MOVE_IN_CONDITIONS,
    options: moveInConditionOptions,
    toEnglish: convertMoveInConditionToEnglish,
    toJapanese: convertMoveInConditionToJapanese,
  },
  {
    name: "amenities",
    pairs: AMENITIES,
    options: amenityOptions,
    toEnglish: convertAmenityToEnglish,
    toJapanese: convertAmenityToJapanese,
  },
  {
    name: "room types",
    pairs: ROOM_TYPES,
    options: roomTypeOptions,
    toEnglish: convertRoomTypeToEnglish,
    toJapanese: convertRoomTypeToJapanese,
  },
  {
    name: "areas",
    pairs: AREAS,
    options: areaOptions,
    toEnglish: convertAreaToEnglish,
    toJapanese: convertAreaToJapanese,
  },
  {
    name: "work types",
    pairs: WORK_TYPES,
    options: workTypeOptions,
    toEnglish: convertWorkTypeToEnglish,
    toJapanese: convertWorkTypeToJapanese,
  },
  {
    name: "market conditions",
    pairs: MARKET_CONDITIONS,
    options: marketConditionOptions,
    toEnglish: convertMarketConditionToEnglish,
    toJapanese: convertMarketConditionToJapanese,
  },
];

describe.each(DICTIONARIES)(
  "$name",
  ({ pairs, options, toEnglish, toJapanese }) => {
    it("lists the UI options in order", () => {
      expect([...options]).toEqual(pairs.map(([japanese]) => japanese));
    });

    it.each(pairs)("converts %s <-> %s", (japanese, english) => {
      expect(toEnglish(japanese)).toBe(english);
      expect(toJapanese(english)).toBe(japanese);
    });

    it("passes unknown values through unchanged", () => {
      expect(toEnglish("unknown")).toBe("unknown");
      expect(toJapanese("unknown")).toBe("unknown");
    });
  },
);

describe("array conversions", () => {
  it("converts benefits in both directions", () => {
    expect(convertBenefitsToEnglish(["チップあり", "Zone1圏内"])).toEqual([
      "tips",
      "zone1_location",
    ]);
    expect(convertBenefitsToJapanese(["tips", "unknown"])).toEqual([
      "チップあり",
      "unknown",
    ]);
  });

  it("converts amenities in both directions", () => {
    expect(convertAmenitiesToEnglish(["家具付き", "ジム付き"])).toEqual([
      "furnished",
      "gym",
    ]);
    expect(convertAmenitiesToJapanese(["furnished", "gym"])).toEqual([
      "家具付き",
      "ジム付き",
    ]);
  });
});

describe("contract period", () => {
  it("converts a number of months to the stored value", () => {
    expect(convertContractPeriodToEnglish(6)).toBe("minimum_period_6_month");
    expect(convertContractPeriodToEnglish("12")).toBe(
      "minimum_period_12_month",
    );
  });

  it("rejects missing or non-positive periods", () => {
    expect(() => convertContractPeriodToEnglish("0")).toThrow();
    expect(() => convertContractPeriodToEnglish("abc")).toThrow();
  });

  it("converts the stored value to Japanese", () => {
    expect(convertContractPeriodToJapanese("minimum_period_6_month")).toBe(
      "契約期間6ヶ月以上",
    );
    expect(convertContractPeriodToJapanese("no_smoking")).toBe("no_smoking");
  });

  it("is handled inside the move-in condition lists", () => {
    expect(
      convertMoveInConditionsToEnglish(["禁煙", "契約期間12ヶ月以上"]),
    ).toEqual(["no_smoking", "minimum_period_12_month"]);
    expect(
      convertMoveInConditionsToJapanese([
        "no_smoking",
        "minimum_period_3_month",
      ]),
    ).toEqual(["禁煙", "契約期間3ヶ月以上"]);
  });
});
