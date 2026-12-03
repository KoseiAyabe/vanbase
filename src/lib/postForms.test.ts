import { describe, expect, it } from "vitest";
import {
  emptyJobForm,
  jobFormFromRecord,
  toJobPayload,
  validateJobForm,
} from "@/lib/jobForm";
import {
  emptyMarketForm,
  marketFormFromRecord,
  toMarketPayload,
  validateMarketForm,
} from "@/lib/marketForm";
import { contactFromColumns, EMPTY_CONTACT } from "@/lib/postForm";
import {
  emptyRentForm,
  rentFormFromRecord,
  toRentPayload,
  validateRentForm,
} from "@/lib/rentForm";
import type {
  JobPostRecord,
  MarketPostRecord,
  RentPostRecord,
} from "@/lib/supabase/types";

const CONTACT = contactFromColumns({
  contact_email: "demo@example.com",
  contact_phone: null,
  contact_line_id: null,
});

const POST_BASE = {
  id: "00000000-0000-4000-8000-000000000001",
  slug: "seed",
  status: "open" as const,
  expires_at: "2027-01-01T00:00:00Z",
  is_hidden: false,
  created_by: "00000000-0000-4000-8000-0000000000aa",
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
  post_images: [],
};

describe("rent form", () => {
  const record = {
    ...POST_BASE,
    category: "rent",
    title: "ダウンタウンのマスタールーム",
    area: "downtown",
    money: 1450,
    description: "静かな部屋です",
    rent_details: {
      post_id: POST_BASE.id,
      room_type: "master_room",
      address_rough: "Davie St 付近",
      access: null,
      deposit: 725,
      available_from: "2026-12-15 00:00:00+00",
      move_in_conditions: ["no_smoking", "minimum_period_6_month"],
      amenities: ["furnished", "gym"],
      contact_email: "demo@example.com",
      contact_phone: null,
      contact_line_id: null,
    },
  } as RentPostRecord;

  it("starts empty with today's move-in date and asks for the required fields", () => {
    const errors = validateRentForm(emptyRentForm("2026-12-03"));
    expect(Object.keys(errors).sort()).toEqual(
      ["address", "area", "deposit", "rent", "roomType", "title"].sort(),
    );
  });

  it("reads a stored post, splitting out the contract period", () => {
    const { values, contact } = rentFormFromRecord(record);
    expect(values).toMatchObject({
      roomType: "マスタールーム",
      area: "ダウンタウン",
      rent: "1450",
      deposit: "725",
      earliestMoveInDate: "2026-12-15",
      hasContractPeriod: true,
      contractMonths: "6",
      moveInConditions: ["禁煙"],
      amenities: ["家具付き", "ジム付き"],
    });
    expect(contact).toEqual(CONTACT);
    expect(validateRentForm(values)).toEqual({});
  });

  it("sends the same values back to the RPCs", () => {
    const { values, contact } = rentFormFromRecord(record);
    expect(toRentPayload(values, contact)).toEqual({
      post: {
        title: "ダウンタウンのマスタールーム",
        area: "downtown",
        money: 1450,
        description: "静かな部屋です",
      },
      details: {
        room_type: "master_room",
        address_rough: "Davie St 付近",
        access: null,
        deposit: 725,
        available_from: "2026-12-15",
        move_in_conditions: ["no_smoking", "minimum_period_6_month"],
        amenities: ["furnished", "gym"],
        contact_email: "demo@example.com",
        contact_phone: null,
        contact_line_id: null,
      },
    });
  });

  it("checks the contract period when it is turned on", () => {
    const { values } = rentFormFromRecord(record);
    expect(
      validateRentForm({ ...values, contractMonths: "0" }).contractMonths,
    ).toBe("契約期間は1ヶ月以上で入力してください。");
    expect(
      validateRentForm({
        ...values,
        hasContractPeriod: false,
        contractMonths: "",
      }),
    ).toEqual({});
  });
});

describe("job form", () => {
  const record = {
    ...POST_BASE,
    category: "job",
    title: "キッチンスタッフ",
    area: "kitsilano",
    money: 18.75,
    description: "調理補助",
    job_details: {
      post_id: POST_BASE.id,
      store_name: "Kits Morning Coffee",
      address: "W 4th Ave",
      access: null,
      work_hours: "part_time",
      requirements: null,
      start_timing: "2026-12-10",
      benefits: ["tips"],
      extra_note: null,
      contact_email: "demo@example.com",
      contact_phone: null,
      contact_line_id: null,
    },
  } as JobPostRecord;

  it("asks for the required fields", () => {
    expect(Object.keys(validateJobForm(emptyJobForm())).sort()).toEqual(
      [
        "address",
        "area",
        "jobDescription",
        "storeName",
        "title",
        "wage",
        "workType",
      ].sort(),
    );
  });

  it("keeps the cents of the wage through the form", () => {
    const { values, contact } = jobFormFromRecord(record);
    expect(values.wage).toBe("18.75");
    expect(validateJobForm(values)).toEqual({});
    expect(toJobPayload(values, contact)).toMatchObject({
      post: { money: 18.75, area: "kitsilano", description: "調理補助" },
      details: {
        work_hours: "part_time",
        start_timing: "2026-12-10",
        benefits: ["tips"],
        requirements: null,
        extra_note: null,
      },
    });
  });
});

describe("market form", () => {
  const record = {
    ...POST_BASE,
    category: "market",
    title: "冬用ジャケット",
    area: "east_vancouver",
    money: 0,
    description: "少し使用感があります",
    market_details: {
      post_id: POST_BASE.id,
      condition: "fair",
      handoff_method: "駅で手渡し",
      extra_note: null,
      contact_email: null,
      contact_phone: null,
      contact_line_id: "vanbase_demo",
    },
  } as MarketPostRecord;

  it("asks for the required fields", () => {
    expect(Object.keys(validateMarketForm(emptyMarketForm())).sort()).toEqual(
      [
        "area",
        "condition",
        "description",
        "handoffMethod",
        "price",
        "title",
      ].sort(),
    );
  });

  it("allows a free item", () => {
    const { values, contact } = marketFormFromRecord(record);
    expect(values).toMatchObject({ price: "0", condition: "やや傷や汚れあり" });
    expect(validateMarketForm(values)).toEqual({});
    expect(toMarketPayload(values, contact)).toEqual({
      post: {
        title: "冬用ジャケット",
        area: "east_vancouver",
        money: 0,
        description: "少し使用感があります",
      },
      details: {
        condition: "fair",
        handoff_method: "駅で手渡し",
        extra_note: null,
        contact_email: null,
        contact_phone: null,
        contact_line_id: "vanbase_demo",
      },
    });
  });

  it("rejects a price that is not a number", () => {
    expect(
      validateMarketForm({ ...emptyMarketForm(), price: "abc" }).price,
    ).toBe("金額を正しく入力してください。");
  });

  it("starts with no contact methods", () => {
    expect(
      marketFormFromRecord({ ...record, market_details: null }).contact,
    ).toEqual(EMPTY_CONTACT);
  });
});
