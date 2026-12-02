"use client";

import { Camera, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import ImageCropModal from "@/components/ImageCropModal";
import {
  MAX_IMAGE_FILE_SIZE,
  MAX_IMAGE_FILE_SIZE_MB,
  MAX_POST_IMAGES,
  POST_IMAGE_ASPECT_RATIO,
} from "@/config/storage";

export type ExistingImageItem = {
  type: "existing";
  id: string;
  url: string;
  path: string;
};
export type NewImageItem = { type: "new"; id: string; file: File };
export type ImageItem = ExistingImageItem | NewImageItem;

type SortableImageProps = {
  item: ImageItem;
  previewUrl: string;
  index: number;
  onRemove: () => void;
};

const SortableImage = ({
  item,
  previewUrl,
  index,
  onRemove,
}: SortableImageProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-100 ${
        isDragging ? "z-10 opacity-50 ring-2 ring-[var(--accent-strong)]" : ""
      }`}
    >
      <Image
        src={previewUrl}
        alt={`写真${index + 1}`}
        fill
        unoptimized
        className="cursor-grab object-cover active:cursor-grabbing"
        draggable={false}
        {...attributes}
        {...listeners}
      />
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm transition hover:bg-white"
        aria-label="写真を削除"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

type PostImageUploaderProps = {
  items: ImageItem[];
  onChange: (items: ImageItem[]) => void;
};

const PostImageUploader = ({ items, onChange }: PostImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [cropQueue, setCropQueue] = useState<string[]>([]);
  const [currentCropSrc, setCurrentCropSrc] = useState<string | null>(null);
  const pendingItemsRef = useRef<ImageItem[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  useEffect(() => {
    const objectUrls: string[] = [];
    const nextPreviews = items.map((item) => {
      if (item.type === "existing") return item.url;
      const url = URL.createObjectURL(item.file);
      objectUrls.push(url);
      return url;
    });
    // Object URLs must be created and revoked in the same effect to stay correct under StrictMode
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreviews(nextPreviews);
    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [items]);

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

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selected.length === 0) return;

    const errors: string[] = [];
    const validUrls: string[] = [];
    let availableSlots = MAX_POST_IMAGES - items.length;

    selected.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        errors.push("画像ファイルのみ追加できます。");
        return;
      }
      if (file.size > MAX_IMAGE_FILE_SIZE) {
        errors.push(
          `1枚あたり${MAX_IMAGE_FILE_SIZE_MB}MB以内の画像を選択してください。`,
        );
        return;
      }
      if (availableSlots <= 0) {
        errors.push(`画像は最大${MAX_POST_IMAGES}枚まで選択できます。`);
        return;
      }
      availableSlots--;
      validUrls.push(URL.createObjectURL(file));
    });

    setErrorMessage(errors[0] ?? "");
    if (validUrls.length === 0) return;

    pendingItemsRef.current = [...items];
    const [first, ...rest] = validUrls;
    setCurrentCropSrc(first);
    setCropQueue(rest);
  };

  const handleCropConfirm = useCallback(
    (croppedFile: File) => {
      if (currentCropSrc) URL.revokeObjectURL(currentCropSrc);
      const nextItems: ImageItem[] = [
        ...pendingItemsRef.current,
        { type: "new", id: crypto.randomUUID(), file: croppedFile },
      ];
      pendingItemsRef.current = nextItems;
      onChange(nextItems);
      shiftQueue(cropQueue);
    },
    [currentCropSrc, cropQueue, onChange, shiftQueue],
  );

  const handleCropCancel = useCallback(() => {
    if (currentCropSrc) URL.revokeObjectURL(currentCropSrc);
    shiftQueue(cropQueue);
  }, [currentCropSrc, cropQueue, shiftQueue]);

  const handleRemove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      onChange(arrayMove(items, oldIndex, newIndex));
    }
  };

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-800">写真</p>
        <p className="text-xs font-medium text-gray-400">
          最大{MAX_POST_IMAGES}枚・ドラッグで並び替え
        </p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={items.map((item) => item.id)}
          strategy={rectSortingStrategy}
        >
          <div className="mt-4 grid grid-cols-3 gap-3">
            {items.map((item, index) => (
              <SortableImage
                key={item.id}
                item={item}
                previewUrl={previews[index] ?? ""}
                index={index}
                onRemove={() => handleRemove(index)}
              />
            ))}
            {Array.from({
              length: Math.max(0, MAX_POST_IMAGES - items.length),
            }).map((_, index) => (
              <button
                key={`slot-${index}`}
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={items.length >= MAX_POST_IMAGES}
                className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 text-gray-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] transition hover:border-[var(--accent-strong)]/40 hover:text-[var(--accent-strong)]/60 disabled:pointer-events-none"
              >
                <Camera className="h-7 w-7" />
              </button>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        className="hidden"
      />

      {errorMessage && (
        <p className="mt-3 text-xs font-semibold text-red-500">
          {errorMessage}
        </p>
      )}

      <div className="mt-4 space-y-1 text-xs text-gray-500">
        <p>
          最大{MAX_POST_IMAGES}枚まで・1枚{MAX_IMAGE_FILE_SIZE_MB}MB以内・合計
          {MAX_POST_IMAGES * MAX_IMAGE_FILE_SIZE_MB}MB以内
        </p>
        <p>アップロード時に自動圧縮されます</p>
        <p>位置情報（Exif）は自動削除されます</p>
      </div>

      {currentCropSrc && (
        <ImageCropModal
          imageSrc={currentCropSrc}
          aspect={POST_IMAGE_ASPECT_RATIO}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
        />
      )}
    </section>
  );
};

export default PostImageUploader;
