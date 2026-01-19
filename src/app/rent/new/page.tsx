"use client";

import Footer from "@/components/Footer";
import { ArrowLeft, Camera, Plus, Save } from "lucide-react";
import Link from "next/link";
import { areaOptions } from "@/lib/mock/areas";
import { useState } from "react";
import {
  convertAmenitiesToEnglish,
  convertAreaToEnglish,
  convertMoveInConditionsToEnglish,
  convertRoomTypeToEnglish,
} from "@/lib/translations";
import { supabase, supabaseFetch } from "@/lib/supabase/client";
import type { Post } from "@/lib/supabase/types";

const conditionOptions = [
  "男性限定",
  "女性限定",
  "日本人限定",
  "禁煙",
];

const equipmentOptions = [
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

const roomTypeOptions = [
  "マスタールーム",
  "セカンドルーム",
  "ソラリウム",
  "デン",
  "ベースメント",
  "その他",
];

const RentNewPostPage = () => {
  const [title, setTitle] = useState("");
  const [roomType, setRoomType] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [access, setAccess] = useState("");
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("");
  const [description, setDescription] = useState("");
  const [contractPeriodChecked, setContractPeriodChecked] = useState(false);
  const [contractPeriodValue, setContractPeriodValue] = useState("");
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [contactMethods, setContactMethods] = useState({
    email: { checked: false, value: "" },
    phone: { checked: false, value: "" },
    line: { checked: false, value: "" },
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  // 今日の日付をYYYY-MM-DD形式で取得
  const today = new Date().toISOString().split("T")[0];
  const [earliestMoveInDate, setEarliestMoveInDate] = useState(today);

  const hasError = (field: string) => Boolean(errors[field]);
  const inputClassName = (field: string) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
      hasError(field) ? "border-red-400" : "border-gray-200"
    }`;

  const toggleSelection = (
    value: string,
    current: string[],
    setCurrent: (items: string[]) => void,
  ) => {
    if (current.includes(value)) {
      setCurrent(current.filter((item) => item !== value));
    } else {
      setCurrent([...current, value]);
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!title.trim()) {
      nextErrors.title = "タイトルを入力してください。";
    }
    if (!roomType) {
      nextErrors.roomType = "部屋の種類を選択してください。";
    }
    if (!area) {
      nextErrors.area = "エリアを選択してください。";
    }
    if (!address.trim()) {
      nextErrors.address = "住所を入力してください。";
    }
    if (!rent.trim() || Number(rent) <= 0) {
      nextErrors.rent = "家賃を正しく入力してください。";
    }
    if (!deposit.trim() || Number(deposit) < 0) {
      nextErrors.deposit = "デポジットを正しく入力してください。";
    }
    if (!earliestMoveInDate) {
      nextErrors.earliestMoveInDate = "最短入居日を入力してください。";
    }
    if (contractPeriodChecked) {
      if (!contractPeriodValue.trim()) {
        nextErrors.contractPeriodValue =
          "契約期間の月数を入力してください。";
      } else if (Number(contractPeriodValue) < 1) {
        nextErrors.contractPeriodValue =
          "契約期間は1ヶ月以上で入力してください。";
      }
    }

    const emailValue = contactMethods.email.value.trim();
    const phoneValue = contactMethods.phone.value.trim();
    const lineValue = contactMethods.line.value.trim();
    const hasContact =
      (contactMethods.email.checked && emailValue) ||
      (contactMethods.phone.checked && phoneValue) ||
      (contactMethods.line.checked && lineValue);

    if (!hasContact) {
      nextErrors.contact = "いずれかの連絡先を入力してください。";
    }

    if (contactMethods.email.checked) {
      if (!emailValue) {
        nextErrors.email = "メールアドレスを入力してください。";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
        nextErrors.email = "メールアドレスの形式が正しくありません。";
      }
    }

    if (contactMethods.phone.checked) {
      const phoneDigits = phoneValue.replace(/\D/g, "");
      if (!phoneValue) {
        nextErrors.phone = "電話番号を入力してください。";
      } else if (phoneDigits.length < 7) {
        nextErrors.phone = "電話番号の形式が正しくありません。";
      }
    }

    if (contactMethods.line.checked && !lineValue) {
      nextErrors.line = "LINE IDを入力してください。";
    }

    return nextErrors;
  };

  const handleSubmit = async () => {
    setSubmitError("");
    setSubmitSuccess(false);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const moveInConditions = [...selectedConditions];
    if (contractPeriodChecked && contractPeriodValue.trim()) {
      moveInConditions.push(`契約期間${contractPeriodValue.trim()}ヶ月以上`);
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const DEV_USER_ID = "00000000-0000-0000-0000-000000000000";

    const postPayload = {
      category: "rent",
      slug: `rent-${Date.now()}`,
      title: title.trim(),
      status: "open",
      area: convertAreaToEnglish(area),
      money: Number(rent),
      description: description.trim(),
      expires_at: expiresAt.toISOString(),
      is_hidden: false,
      created_by: DEV_USER_ID, 
    };
    
    // const {
    //   data: { user },
    //   error: userError,
    // } = await supabaseFetch.auth.getUser();

    // if (userError || !user) {
    //   throw new Error("ログイン情報を取得できませんでした。");
    // }

    const contactEmail = contactMethods.email.checked
    ? contactMethods.email.value.trim()
    : null;
    const contactPhone = contactMethods.phone.checked
    ? contactMethods.phone.value.trim()
    : null;
    const contactLineId = contactMethods.line.checked
    ? contactMethods.line.value.trim()
    : null;

    // ★ ここで確認
    console.log("postPayload before insert:", postPayload);
    console.log("SUPABASE_URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);

//     const { data: { session }, error: sessionError } = await supabase.auth.getSession();
//     if (sessionError) throw sessionError;
//     if (!session) throw new Error("ログインセッションがありません。");
// const accessToken = session.access_token;

console.log("postPayload before insert:", postPayload);
// console.log("accessToken (head):", accessToken.slice(0, 20));

    setIsSubmitting(true);
    try {
      const createdPosts = await supabaseFetch<Post[]>("posts", {}, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(postPayload),
      });

      const createdPost = createdPosts[0];
      if (!createdPost) {
        throw new Error("投稿の作成に失敗しました。");
      }

      await supabaseFetch("rent_details", {}, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          post_id: createdPost.id,
          room_type: convertRoomTypeToEnglish(roomType),
          address_rough: address.trim(),
          access: access.trim() ? access.trim() : null,
          deposit: Number(deposit),
          available_from: earliestMoveInDate,
          move_in_conditions: moveInConditions.length
            ? convertMoveInConditionsToEnglish(moveInConditions)
            : null,
          amenities: selectedAmenities.length
            ? convertAmenitiesToEnglish(selectedAmenities)
            : null,
          contact_email: contactEmail,
          contact_phone: contactPhone,
          contact_line_id: contactLineId,
        }),
      });

      setSubmitSuccess(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "投稿の登録に失敗しました。",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasValidationErrors = Object.keys(errors).length > 0;
  const helperMessage = submitSuccess
    ? "投稿が完了しました。"
    : submitError
      ? submitError
      : hasValidationErrors
        ? "必須項目を入力してください"
        : "";
  const helperMessageClass = submitSuccess
    ? "text-green-600"
    : submitError
      ? "text-red-500"
      : "text-[var(--accent-strong)]";
      
  return (
    <div className="relative min-h-screen bg-[var(--background)] text-gray-900">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-700 transition hover:text-[var(--accent-strong)]"
            aria-label="一覧に戻る"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">戻る</span>
          </Link>
          <p className="text-base font-semibold text-gray-900">
            賃貸の新規投稿
          </p>
          <button
            type="button"
            className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent-strong)] transition hover:bg-[var(--accent-soft)]/80"
          >
            <Save className="h-4 w-4" />
            <span>下書き保存</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-screen-sm flex-col gap-6 px-4 pb-44 pt-6">
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800">写真</p>
            <p className="text-xs font-medium text-gray-400">最大5枚</p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 text-gray-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
              >
                <Camera className="h-7 w-7" />
              </div>
            ))}
          </div>

          <button
            type="button"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent-strong)] bg-white px-4 py-3 text-sm font-semibold text-[var(--accent-strong)] transition hover:bg-[var(--accent-soft)]/40"
          >
            <Plus className="h-5 w-5" />
            写真を追加
          </button>

          <div className="mt-4 space-y-1 text-xs text-gray-500">
            <p>最大5枚まで・1枚2MB以内・合計10MB以内</p>
            <p>アップロード時に自動圧縮されます</p>
            <p>位置情報（Exif）は自動削除されます</p>
          </div>
        </section>

        <section className="space-y-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>タイトル</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClassName("title")}
              placeholder="例：バンクーバー中心部のコンドミニアム"
            />
            {hasError("title") && (
              <p className="text-sm text-red-500">{errors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>部屋の種類</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <select
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
                hasError("roomType") ? "border-red-400" : "border-gray-200"
              }`}
            >
              <option value="">選択してください</option>
              {roomTypeOptions.map((roomType) => (
                <option key={roomType} value={roomType}>
                  {roomType}
                </option>
              ))}
            </select>
            {hasError("roomType") && (
              <p className="text-sm text-red-500">{errors.roomType}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>エリア</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
                hasError("area") ? "border-red-400" : "border-gray-200"
              }`}
            >
              <option value="">選択してください</option>
              {areaOptions.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
            {hasError("area") && (
              <p className="text-sm text-red-500">{errors.area}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>住所</span>
              <span className="text-[var(--accent-strong)]">(必須・ざっくりでOK)</span>
            </div>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={inputClassName("address")}
              placeholder="例：イエールタウン近辺"
            />
            {hasError("address") && (
              <p className="text-sm text-red-500">{errors.address}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>アクセス</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <input
              value={access}
              onChange={(e) => setAccess(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="例：Yeletown stationまで徒歩6分"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>家賃</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <div className="relative">
              <input
                type="number"
                inputMode="numeric"
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
                  hasError("rent") ? "border-red-400" : "border-gray-200"
                }`}
                placeholder="1000"
              />
              {/* <input
                  type="number"
                  min="1"
                  value={contractPeriodValue}
                  onChange={(e) => setContractPeriodValue(e.target.value)}
                  placeholder="2"
                  className="w-20 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
                /> */}
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-gray-400">
                CAD
              </span>
            </div>
            {hasError("rent") && (
              <p className="text-sm text-red-500">{errors.rent}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>デポジット</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <div className="relative">
              <input
                type="number"
                inputMode="numeric"
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
                  hasError("deposit") ? "border-red-400" : "border-gray-200"
                }`}
                placeholder="500"
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-gray-400">
                CAD
              </span>
            </div>
            {hasError("deposit") && (
              <p className="text-sm text-red-500">{errors.deposit}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>最短入居日</span>
              <span className="text-[var(--accent-strong)]">(必須)</span>
            </div>
            <input
              type="date"
              value={earliestMoveInDate}
              onChange={(e) => setEarliestMoveInDate(e.target.value)}
              min={today}
              className={inputClassName("earliestMoveInDate")}
            />
            {hasError("earliestMoveInDate") && (
              <p className="text-sm text-red-500">
                {errors.earliestMoveInDate}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>入居条件</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            {/* <textarea
              rows={3}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="例：女性限定、最低6ヶ月、禁煙"
            /> */}
            <div className="grid grid-cols-2 gap-3">
              {conditionOptions.map((condition) => (
                <label
                  key={condition}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60"
                >
                  <input
                    type="checkbox"
                    checked={selectedConditions.includes(condition)}
                    onChange={() =>
                      toggleSelection(
                        condition,
                        selectedConditions,
                        setSelectedConditions,
                      )
                    }
                    className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                  />
                  <span>{condition}</span>
                </label>
              ))}
              <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60">
                <input
                  type="checkbox"
                  checked={contractPeriodChecked}
                  onChange={(e) => {
                    setContractPeriodChecked(e.target.checked);
                    if (!e.target.checked) {
                      setContractPeriodValue("");
                    }
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                />
                <span>契約期間</span>
              </label>
            </div>
            {contractPeriodChecked && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  value={contractPeriodValue}
                  onChange={(e) => setContractPeriodValue(e.target.value)}
                  placeholder="2"
                  className={`w-20 rounded-xl border bg-white px-3 py-2 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 ${
                    hasError("contractPeriodValue")
                      ? "border-red-400"
                      : "border-gray-200"
                  }`}
                />
                <span className="text-sm text-gray-800">ヶ月以上</span>
              </div>
            )}
            {hasError("contractPeriodValue") && (
              <p className="text-sm text-red-500">
                {errors.contractPeriodValue}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>設備</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {equipmentOptions.map((equipment) => (
                <label
                  key={equipment}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60"
                >
                  <input
                    type="checkbox"
                    checked={selectedAmenities.includes(equipment)}
                    onChange={() =>
                      toggleSelection(
                        equipment,
                        selectedAmenities,
                        setSelectedAmenities,
                      )
                    }
                    className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                  />
                  <span>{equipment}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>詳細情報</span>
              <span className="text-gray-400">(任意)</span>
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10"
              placeholder="追加の情報があれば記入してください"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span>連絡先</span>
              <span className="text-[var(--accent-strong)]">(必須・複数選択可)</span>
            </div>
            {hasError("contact") && (
              <p className="text-sm text-red-500">{errors.contact}</p>
            )}
            <div className="space-y-3">
              <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60">
                <input
                  type="checkbox"
                  checked={contactMethods.email.checked}
                  onChange={(e) => {
                    setContactMethods({
                      ...contactMethods,
                      email: {
                        checked: e.target.checked,
                        value: e.target.checked ? contactMethods.email.value : "",
                      },
                    });
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                />
                <span>メール</span>
              </label>
              {contactMethods.email.checked && (
                <input
                  type="email"
                  value={contactMethods.email.value}
                  onChange={(e) =>
                    setContactMethods({
                      ...contactMethods,
                      email: { ...contactMethods.email, value: e.target.value },
                    })
                  }
                  className={inputClassName("email")}
                  placeholder="例：example@email.com"
                />
              )}
              {hasError("email") && (
                <p className="text-sm text-red-500">{errors.email}</p>
              )}

              <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60">
                <input
                  type="checkbox"
                  checked={contactMethods.phone.checked}
                  onChange={(e) => {
                    setContactMethods({
                      ...contactMethods,
                      phone: {
                        checked: e.target.checked,
                        value: e.target.checked ? contactMethods.phone.value : "",
                      },
                    });
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                />
                <span>電話番号</span>
              </label>
              {contactMethods.phone.checked && (
                <input
                  type="tel"
                  inputMode="numeric"
                  value={contactMethods.phone.value}
                  onChange={(e) =>
                    setContactMethods({
                      ...contactMethods,
                      phone: { ...contactMethods.phone, value: e.target.value },
                    })
                  }
                  className={inputClassName("phone")}
                  placeholder="例：604-123-4567"
                />
              )}
              {hasError("phone") && (
                <p className="text-sm text-red-500">{errors.phone}</p>
              )}

              <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60">
                <input
                  type="checkbox"
                  checked={contactMethods.line.checked}
                  onChange={(e) => {
                    setContactMethods({
                      ...contactMethods,
                      line: {
                        checked: e.target.checked,
                        value: e.target.checked ? contactMethods.line.value : "",
                      },
                    });
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                />
                <span>LINE ID</span>
              </label>
              {contactMethods.line.checked && (
                <input
                  type="text"
                  value={contactMethods.line.value}
                  onChange={(e) =>
                    setContactMethods({
                      ...contactMethods,
                      line: { ...contactMethods.line, value: e.target.value },
                    })
                  }
                  className={inputClassName("line")}
                  placeholder="例：line_id_123"
                />
              )}
              {hasError("line") && (
                <p className="text-sm text-red-500">{errors.line}</p>
              )}
            </div>
          </div>

        </section>

        <section className="rounded-2xl border border-yellow-100 bg-yellow-50 p-4 text-sm text-yellow-800 shadow-sm">
          <p className="font-semibold">投稿の有効期限：30日</p>
          <p className="mt-1">60日を超えた投稿は自動的にアーカイブされます</p>
          <p className="mt-1">必要であれば再投稿をお願いします</p>
        </section>

        <Footer />
      </main>

      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto w-full max-w-screen-sm px-4 py-4">
          {helperMessage && (
            <p className={`mb-2 text-xs font-semibold ${helperMessageClass}`}>
              {helperMessage}
            </p>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full rounded-full bg-[var(--accent-strong)] px-4 py-4 text-base font-semibold text-white shadow-lg shadow-[var(--accent-strong)]/30 transition hover:translate-y-[-1px] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "投稿中..." : "投稿する"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RentNewPostPage;