"use client";

import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import { cropImage } from "@/lib/cropImage";

type Props = {
  imageSrc: string;
  onConfirm: (croppedFile: File) => void;
  onCancel: () => void;
  aspect?: number;
  // Longest side of the output in pixels
  maxSide: number;
};

const ImageCropModal = ({
  imageSrc,
  onConfirm,
  onCancel,
  aspect = 1,
  maxSide,
}: Props) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCropComplete = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedArea(croppedAreaPixels);
  }, []);

  const handleConfirm = async () => {
    if (!croppedArea) return;
    setIsProcessing(true);
    try {
      const file = await cropImage(imageSrc, croppedArea, maxSide);
      onConfirm(file);
    } catch {
      // If crop fails, fall back to cancel
      onCancel();
    } finally {
      setIsProcessing(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/80">
      <div className="relative flex-1">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={aspect}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={handleCropComplete}
        />
      </div>

      <div className="flex items-center justify-center gap-6 bg-black/90 px-6 py-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isProcessing}
          className="rounded-full border border-white/30 px-6 py-2 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-50"
        >
          キャンセル
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isProcessing}
          className="rounded-full bg-brand px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:opacity-50"
        >
          {isProcessing ? "処理中..." : "確定"}
        </button>
      </div>
    </div>,
    document.body,
  );
};

export default ImageCropModal;
