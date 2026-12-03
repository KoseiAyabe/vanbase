import type { Area } from "react-easy-crop";

/**
 * Output size for a crop: the same shape, shrunk so the longer side is at most maxSide.
 * Smaller crops keep their size.
 */
export function fitWithin(
  width: number,
  height: number,
  maxSide: number,
): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

/**
 * Crop an image to the given pixel area, shrink it to fit maxSide, and return it as a JPEG file.
 * Phone photos come out well under the upload limit this way.
 */
export async function cropImage(
  imageSrc: string,
  cropArea: Area,
  maxSide: number,
): Promise<File> {
  const image = await loadImage(imageSrc);
  const size = fitWithin(cropArea.width, cropArea.height, maxSide);

  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context not available");

  ctx.drawImage(
    image,
    cropArea.x,
    cropArea.y,
    cropArea.width,
    cropArea.height,
    0,
    0,
    size.width,
    size.height,
  );

  return new Promise<File>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to create image blob"));
          return;
        }
        resolve(new File([blob], "photo.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9,
    );
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
