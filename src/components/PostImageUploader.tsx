"use client";

import { Camera, Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import ImageCropModal from "@/components/ImageCropModal";

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 2 * 1024 * 1024;

type PostImageUploaderProps = {
  files: File[];
  onChange: (files: File[]) => void;
};

const PostImageUploader = ({ files, onChange }: PostImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [cropQueue, setCropQueue] = useState<string[]>([]);
  const [currentCropSrc, setCurrentCropSrc] = useState<string | null>(null);
  const pendingFilesRef = useRef<File[]>([]);

  useEffect(() => {
    const nextPreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews(nextPreviews);

    return () => {
      nextPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  const shiftQueue = useCallback((queue: string[]) => {
    if (queue.length > 0) {
      const [next, ...rest] = queue;
      setCurrentCropSrc(next);
      setCropQueue(rest);
    } else {
      setCurrentCropSrc(null);
      setCropQueue([]);
    }
  }, []);

  const handleOpenPicker = () => {
    inputRef.current?.click();
  };

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selected.length === 0) {
      return;
    }

    const errors: string[] = [];
    const validUrls: string[] = [];
    let availableSlots = MAX_IMAGES - files.length;

    selected.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        errors.push("画像ファイルのみ追加できます。");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        errors.push("1枚あたり2MB以内の画像を選択してください。");
        return;
      }
      if (availableSlots <= 0) {
        errors.push("画像は最大5枚まで選択できます。");
        return;
      }
      availableSlots--;
      validUrls.push(URL.createObjectURL(file));
    });

    setErrorMessage(errors[0] ?? "");

    if (validUrls.length === 0) return;

    // Store current files as the base for adding cropped results
    pendingFilesRef.current = [...files];

    // Start crop queue
    const [first, ...rest] = validUrls;
    setCurrentCropSrc(first);
    setCropQueue(rest);
  };

  const handleCropConfirm = useCallback(
    (croppedFile: File) => {
      if (currentCropSrc) {
        URL.revokeObjectURL(currentCropSrc);
      }
      const nextFiles = [...pendingFilesRef.current, croppedFile];
      pendingFilesRef.current = nextFiles;
      onChange(nextFiles);
      shiftQueue(cropQueue);
    },
    [currentCropSrc, cropQueue, onChange, shiftQueue],
  );

  const handleCropCancel = useCallback(() => {
    if (currentCropSrc) {
      URL.revokeObjectURL(currentCropSrc);
    }
    shiftQueue(cropQueue);
  }, [currentCropSrc, cropQueue, shiftQueue]);

  const handleRemove = (index: number) => {
    const nextFiles = files.filter((_, fileIndex) => fileIndex !== index);
    onChange(nextFiles);
  };

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-800">写真</p>
        <p className="text-xs font-medium text-gray-400">最大5枚</p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {previews.map((previewUrl, index) => (
          <div
            key={previewUrl}
            className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
          >
            <img
              src={previewUrl}
              alt={`選択された写真${index + 1}`}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm transition hover:bg-white"
              aria-label="写真を削除"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}

        {Array.from({ length: Math.max(0, MAX_IMAGES - previews.length) }).map(
          (_, index) => (
            <div
              key={index}
              className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 text-gray-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
            >
              <Camera className="h-7 w-7" />
            </div>
          ),
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        className="hidden"
      />

      <button
        type="button"
        onClick={handleOpenPicker}
        disabled={files.length >= MAX_IMAGES}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent-strong)] bg-white px-4 py-3 text-sm font-semibold text-[var(--accent-strong)] transition hover:bg-[var(--accent-soft)]/40 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="h-5 w-5" />
        写真を追加
      </button>

      {errorMessage && (
        <p className="mt-3 text-xs font-semibold text-red-500">
          {errorMessage}
        </p>
      )}

      <div className="mt-4 space-y-1 text-xs text-gray-500">
        <p>最大5枚まで・1枚2MB以内・合計10MB以内</p>
        <p>アップロード時に自動圧縮されます</p>
        <p>位置情報（Exif）は自動削除されます</p>
      </div>

      {currentCropSrc && (
        <ImageCropModal
          imageSrc={currentCropSrc}
          aspect={3 / 4}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
        />
      )}
    </section>
  );
};

export default PostImageUploader;
