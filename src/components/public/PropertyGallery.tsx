"use client";

import { useState } from "react";
import { Images } from "lucide-react";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const safeImages =
    images.length > 0 ? images : ["/images/seed/listing-apt-living.webp"];

  return (
    <>
      <div className="grid gap-3 md:grid-cols-[1.6fr_1fr]">
        <button
          type="button"
          onClick={() => setActiveIndex(0)}
          className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[var(--surface-muted)] text-left"
        >
          <img
            src={safeImages[0]}
            alt={`${title} - ảnh chính`}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <span className="absolute bottom-3 right-3 inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--navy-950)]/85 px-3.5 py-1.5 text-xs font-semibold text-white">
            <Images className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            <span>Xem tất cả ảnh ({safeImages.length})</span>
          </span>
        </button>

        {safeImages.length > 1 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:grid-rows-2">
            {safeImages.slice(1, 3).map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx + 1)}
                className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[var(--surface-muted)] md:aspect-auto md:h-full"
              >
                <img
                  src={src}
                  alt={`${title} - ảnh ${idx + 2}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        ) : (
          <div className="hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-6 md:flex md:flex-col md:justify-center">
            <p className="text-xs font-semibold text-[var(--gold-600)]">Ảnh thực tế</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-600)]">
              Hình ảnh được kiểm tra trước khi đăng công khai để phản ánh đúng hiện trạng tài sản.
            </p>
          </div>
        )}
      </div>

      <ImageLightbox
        images={safeImages}
        activeIndex={activeIndex}
        altPrefix={title}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </>
  );
}
