"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PostFormShell, {
  type FieldProps,
  type SubmitPayload,
  type ContactMethods,
  type NewImageItem,
  type ExistingImageItem,
} from "@/components/PostFormShell";
import { areaOptions } from "@/lib/mock/areas";
import {
  convertAmenitiesToEnglish,
  convertAmenitiesToJapanese,
  convertAreaToEnglish,
  convertAreaToJapanese,
  convertMoveInConditionsToEnglish,
  convertMoveInConditionToJapanese,
  convertRoomTypeToEnglish,
  convertRoomTypeToJapanese,
} from "@/lib/translations";
import { supabaseAuth } from "@/lib/supabase/client";
import { uploadPostImagesOnly } from "@/lib/postImageUploads";

const conditionOptions = ["男性限定", "女性限定", "日本人限定", "禁煙"];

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

const RentEditPage = ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = use(params);
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];

  const [isLoadingData, setIsLoadingData] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [postId, setPostId] = useState("");
  const [existingImages, setExistingImages] = useState<{ id: string; path: string }[]>([]);

  const [title, setTitle] = useState("");
  const [roomType, setRoomType] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [access, setAccess] = useState("");
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("");
  const [earliestMoveInDate, setEarliestMoveInDate] = useState(today);
  const [contractPeriodChecked, setContractPeriodChecked] = useState(false);
  const [contractPeriodValue, setContractPeriodValue] = useState("");
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [description, setDescription] = useState("");

  const [initialContactMethods, setInitialContactMethods] =
    useState<ContactMethods>({
      email: { checked: false, value: "" },
      phone: { checked: false, value: "" },
      line: { checked: false, value: "" },
    });

  useEffect(() => {
    const load = async () => {
      const {
        data: { session },
      } = await supabaseAuth.auth.getSession();
      if (!session) {
        setLoadError("ログインしてください。");
        setIsLoadingData(false);
        return;
      }

      const res = await fetch(`/api/posts/${slug}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (!res.ok) {
        setLoadError(
          res.status === 403
            ? "この投稿を編集する権限がありません。"
            : "データの取得に失敗しました。",
        );
        setIsLoadingData(false);
        return;
      }

      const post = await res.json();
      const d = post.rent_details;

      setPostId(post.id);
      setExistingImages(
        ((post.post_images ?? []) as { id: string; path: string; sort_order: number | null }[])
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map(({ id, path }) => ({ id, path })),
      );
      setTitle(post.title);
      setArea(convertAreaToJapanese(post.area));
      setRent(String(post.money));
      setDescription(post.description ?? "");
      setRoomType(convertRoomTypeToJapanese(d.room_type));
      setAddress(d.address_rough ?? "");
      setAccess(d.access ?? "");
      setDeposit(d.deposit != null ? String(d.deposit) : "0");
      setEarliestMoveInDate(
        d.available_from ? d.available_from.split("T")[0] : today,
      );

      const conditions = (d.move_in_conditions ?? []) as string[];
      const stdConditions: string[] = [];
      let contractMonths = "";
      for (const c of conditions) {
        const match = c.match(/^minimum_period_(\d+)_month$/);
        if (match) {
          contractMonths = match[1];
        } else {
          stdConditions.push(convertMoveInConditionToJapanese(c));
        }
      }
      setSelectedConditions(stdConditions);
      if (contractMonths) {
        setContractPeriodChecked(true);
        setContractPeriodValue(contractMonths);
      }

      setSelectedAmenities(convertAmenitiesToJapanese(d.amenities ?? []));

      setInitialContactMethods({
        email: { checked: !!d.contact_email, value: d.contact_email ?? "" },
        phone: { checked: !!d.contact_phone, value: d.contact_phone ?? "" },
        line: {
          checked: !!d.contact_line_id,
          value: d.contact_line_id ?? "",
        },
      });

      setIsLoadingData(false);
    };

    load().catch(() => {
      setLoadError("データの取得に失敗しました。");
      setIsLoadingData(false);
    });
  }, [slug]);

  const validateFields = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = "タイトルを入力してください。";
    if (!roomType) errs.roomType = "部屋の種類を選択してください。";
    if (!area) errs.area = "エリアを選択してください。";
    if (!address.trim()) errs.address = "住所を入力してください。";
    if (!rent.trim() || Number(rent) <= 0)
      errs.rent = "家賃を正しく入力してください。";
    if (!deposit.trim() || Number(deposit) < 0)
      errs.deposit = "デポジットを正しく入力してください。";
    if (!earliestMoveInDate)
      errs.earliestMoveInDate = "最短入居日を入力してください。";
    if (contractPeriodChecked) {
      if (!contractPeriodValue.trim()) {
        errs.contractPeriodValue = "契約期間の月数を入力してください。";
      } else if (Number(contractPeriodValue) < 1) {
        errs.contractPeriodValue = "契約期間は1ヶ月以上で入力してください。";
      }
    }
    return errs;
  };

  const handleSubmit = async ({ orderedItems, contact }: SubmitPayload) => {
    const moveInConditions = [...selectedConditions];
    if (contractPeriodChecked && contractPeriodValue.trim()) {
      moveInConditions.push(`契約期間${contractPeriodValue.trim()}ヶ月以上`);
    }

    const newFiles = orderedItems
      .filter((item): item is NewImageItem => item.type === "new")
      .map((item) => item.file);
    const rawNewUploads = newFiles.length
      ? await uploadPostImagesOnly(postId, newFiles)
      : [];

    let newIdx = 0;
    const allImages = orderedItems.map((item, sortOrder) => {
      if (item.type === "existing") {
        return { path: (item as ExistingImageItem).path, sort_order: sortOrder, mime: null, bytes: null, width: null, height: null };
      }
      const upload = rawNewUploads[newIdx++];
      return { ...upload, sort_order: sortOrder };
    });

    const { data: updatedPost, error: rpcError } = await supabaseAuth.rpc(
      "update_rent_post",
      {
        p_post_id: postId,
        p_post: {
          title: title.trim(),
          area: convertAreaToEnglish(area),
          money: Number(rent),
          description: description.trim(),
        },
        p_rent_details: {
          room_type: convertRoomTypeToEnglish(roomType),
          address_rough: address.trim(),
          access: access.trim() || null,
          deposit: Number(deposit),
          available_from: earliestMoveInDate,
          move_in_conditions: moveInConditions.length
            ? convertMoveInConditionsToEnglish(moveInConditions)
            : null,
          amenities: selectedAmenities.length
            ? convertAmenitiesToEnglish(selectedAmenities)
            : null,
          contact_email: contact.email.checked
            ? contact.email.value.trim()
            : null,
          contact_phone: contact.phone.checked
            ? contact.phone.value.trim()
            : null,
          contact_line_id: contact.line.checked
            ? contact.line.value.trim()
            : null,
        },
        p_all_images: allImages,
      },
    );

    if (rpcError) throw new Error(rpcError.message);
    if (!updatedPost) throw new Error("更新に失敗しました。");

    alert("更新が完了しました。");
    router.push(`/rent/${slug}`);
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-red-500">
        {loadError}
      </div>
    );
  }

  if (isLoadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
        読み込み中...
      </div>
    );
  }

  return (
    <PostFormShell
      pageTitle="賃貸の編集"
      backHref={`/rent/${slug}`}
      submitLabel="更新する"
      existingImages={existingImages}
      initialContactMethods={initialContactMethods}
      validateFields={validateFields}
      onSubmit={handleSubmit}
      renderFields={({
        inputClassName,
        hasError,
        errors,
        isLocked,
        toggleSelection,
      }: FieldProps) => (
        <>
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
              disabled={isLocked}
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
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                hasError("roomType") ? "border-red-400" : "border-gray-200"
              }`}
              disabled={isLocked}
            >
              <option value="">選択してください</option>
              {roomTypeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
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
              className={`w-full rounded-xl border bg-white px-4 py-3 text-base font-medium text-gray-800 shadow-sm transition focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                hasError("area") ? "border-red-400" : "border-gray-200"
              }`}
              disabled={isLocked}
            >
              <option value="">選択してください</option>
              {areaOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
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
              <span className="text-[var(--accent-strong)]">
                (必須・ざっくりでOK)
              </span>
            </div>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={inputClassName("address")}
              placeholder="例：イエールタウン近辺"
              disabled={isLocked}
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="例：Yeletown stationまで徒歩6分"
              disabled={isLocked}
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
                className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                  hasError("rent") ? "border-red-400" : "border-gray-200"
                }`}
                placeholder="1000"
                disabled={isLocked}
              />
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
                className={`w-full rounded-xl border bg-white px-4 py-3 pr-16 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                  hasError("deposit") ? "border-red-400" : "border-gray-200"
                }`}
                placeholder="500"
                disabled={isLocked}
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
              className={inputClassName("earliestMoveInDate")}
              disabled={isLocked}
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
                    disabled={isLocked}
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
                    if (!e.target.checked) setContractPeriodValue("");
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]"
                  disabled={isLocked}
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
                  className={`w-20 rounded-xl border bg-white px-3 py-2 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                    hasError("contractPeriodValue")
                      ? "border-red-400"
                      : "border-gray-200"
                  }`}
                  disabled={isLocked}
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
                    disabled={isLocked}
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
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-strong)]/10 disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="追加の情報があれば記入してください"
              disabled={isLocked}
            />
          </div>
        </>
      )}
    />
  );
};

export default RentEditPage;
