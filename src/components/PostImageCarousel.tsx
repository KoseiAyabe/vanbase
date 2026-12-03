"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type PostImageCarouselProps = {
  images: string[];
  altText: string;
};

const PostImageCarousel = ({ images, altText }: PostImageCarouselProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevImageCount, setPrevImageCount] = useState(images.length);

  // Reset to the first image when the image set changes (adjusting state during render)
  if (images.length !== prevImageCount) {
    setPrevImageCount(images.length);
    setActiveIndex(0);
  }

  const updateActiveIndex = () => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    if (width === 0) return;

    const nextIndex = Math.round(container.scrollLeft / width);
    setActiveIndex(Math.min(Math.max(nextIndex, 0), images.length - 1));
  };

  const handleDotClick = (index: number) => {
    const container = containerRef.current;
    if (!container) return;

    container.scrollTo({
      left: container.clientWidth * index,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative bg-white">
      <div
        ref={containerRef}
        onScroll={updateActiveIndex}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth"
      >
        {images.map((imageUrl, index) => (
          <div
            key={`${imageUrl}-${index}`}
            className="relative aspect-[4/3] w-full shrink-0 snap-start"
          >
            <Image
              src={imageUrl}
              alt={`${altText}の写真${index + 1}`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 600px"
              loading={index === 0 ? "eager" : "lazy"}
            />
          </div>
        ))}
      </div>

      <div className="absolute top-3 right-3 rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">
        {activeIndex + 1}/{images.length}
      </div>

      <div className="flex items-center justify-center gap-1 py-3">
        {images.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => handleDotClick(index)}
            className={`h-2.5 w-2.5 rounded-full transition ${
              index === activeIndex
                ? "bg-[var(--accent-strong)]"
                : "bg-gray-200"
            }`}
            aria-label={`画像${index + 1}を表示`}
          />
        ))}
      </div>
    </section>
  );
};

export default PostImageCarousel;
