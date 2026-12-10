"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { computeScrollProgress, lerp } from "@/lib/home-motion";

interface HomeBrandCollageProps {
  brandName: string;
  regions: string[];
}

/**
 * Renders the sticky 4-photo scroll collage on desktop and a compact stacked collage on mobile.
 */
export function HomeBrandCollage({ brandName, regions }: HomeBrandCollageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [settledStatic, setSettledStatic] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setSettledStatic(true);
      setProgress(1);
      return;
    }

    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      setProgress(computeScrollProgress(rect.top, scrollable));
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const p = settledStatic ? 1 : progress;
  const phasePhotos = Math.min(1, p / 0.72);
  const phaseCopy = Math.max(0, Math.min(1, (p - 0.34) / 0.42));
  const regionLabel = regions.join(" · ");

  return (
    <>
      {/* Desktop Sticky Scroll Collage */}
      <section
        ref={sectionRef}
        aria-label={`Giới thiệu ${brandName}`}
        className="relative hidden h-[185svh] bg-[var(--surface-bg)] lg:block"
      >
        <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden pt-12">
          <div className="container-logen relative flex h-[78svh] items-center justify-center lg:scale-[0.82] xl:scale-100">
            {/* Top-left photo (starts centered & large, shrinks smoothly into corner) */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 w-[480px] overflow-hidden rounded-3xl bg-[var(--navy-900)] shadow-lg"
              style={{
                transform: `translate(-50%, -50%) translate(${lerp(0, -405, phasePhotos)}px, ${lerp(0, -145, phasePhotos)}px) scale(${lerp(1.18, 0.54, phasePhotos)})`,
              }}
            >
              <img
                src="/images/seed/listing-apt-living.webp"
                alt={`Không gian căn hộ do ${brandName} thẩm định`}
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <span
                className="absolute bottom-3 left-3 rounded-full bg-[var(--navy-950)]/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md"
                style={{ opacity: phaseCopy }}
              >
                {regionLabel}
              </span>
            </div>

            {/* Bottom-left flanking photo */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 z-10 w-[236px] overflow-hidden rounded-2xl bg-[var(--navy-900)] shadow-md"
              style={{
                opacity: lerp(0.18, 1, phasePhotos),
                transform: `translate(-50%, -50%) translate(${lerp(-470, -405, phasePhotos)}px, ${lerp(200, 145, phasePhotos)}px) rotate(${lerp(7, 0, phasePhotos)}deg) scale(${lerp(0.84, 1, phasePhotos)})`,
              }}
            >
              <img
                src="/images/seed/project-river-city.webp"
                alt="Toàn cảnh khu căn hộ ven sông"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            {/* Top-right flanking photo */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 z-10 w-[248px] overflow-hidden rounded-2xl bg-[var(--navy-900)] shadow-md"
              style={{
                opacity: lerp(0.18, 1, phasePhotos),
                transform: `translate(-50%, -50%) translate(${lerp(475, 405, phasePhotos)}px, ${lerp(-205, -145, phasePhotos)}px) rotate(${lerp(-6, 0, phasePhotos)}deg) scale(${lerp(0.84, 1, phasePhotos)})`,
              }}
            >
              <img
                src="/images/seed/project-garden-villas.webp"
                alt="Khu biệt thự sân vườn đã rà soát hồ sơ"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            {/* Bottom-right flanking photo */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 z-10 w-[236px] overflow-hidden rounded-2xl bg-[var(--navy-900)] shadow-md"
              style={{
                opacity: lerp(0.18, 1, phasePhotos),
                transform: `translate(-50%, -50%) translate(${lerp(465, 405, phasePhotos)}px, ${lerp(205, 145, phasePhotos)}px) rotate(${lerp(5, 0, phasePhotos)}deg) scale(${lerp(0.84, 1, phasePhotos)})`,
              }}
            >
              <img
                src="/images/seed/listing-townhouse.webp"
                alt="Nhà phố thương mại kiểm duyệt minh bạch"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            {/* Center Editorial Copy */}
            <div
              className="relative z-30 max-w-md text-center"
              style={{
                opacity: phaseCopy,
                transform: `translateY(${lerp(24, 0, phaseCopy)}px)`,
                pointerEvents: phaseCopy > 0.25 ? "auto" : "none",
              }}
            >
              <h2 className="font-display text-3xl font-extrabold leading-tight text-[var(--navy-900)] xl:text-4xl">
                Tìm nhà, lo giấy tờ{" "}
                <span className="text-[var(--gold-600)]">cùng một đầu mối</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--ink-600)] xl:text-base">
                {brandName} giới thiệu dự án, rà soát tin đăng và hỗ trợ pháp lý tại{" "}
                {regions.join(", ")}.
              </p>
              <div className="mt-6 flex justify-center">
                <Link
                  href="/gioi-thieu"
                  className="lgn-btn-sheen inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--navy-800)]"
                >
                  <span>Tìm hiểu về {brandName}</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Compact Stacked Collage */}
      <section className="py-12 lg:hidden">
        <div className="container-logen space-y-6 text-center">
          <h2 className="font-display text-2xl font-extrabold leading-tight text-[var(--navy-900)] sm:text-3xl">
            Tìm nhà, lo giấy tờ{" "}
            <span className="text-[var(--gold-600)]">cùng một đầu mối</span>
          </h2>

          <div className="mx-auto max-w-md">
            <div className="overflow-hidden rounded-3xl bg-[var(--navy-900)] shadow-md">
              <img
                src="/images/seed/listing-apt-living.webp"
                alt={`Không gian căn hộ do ${brandName} thẩm định`}
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="-mt-8 grid grid-cols-2 gap-3 px-4">
              <div className="overflow-hidden rounded-2xl border-2 border-[var(--surface-card)] bg-[var(--navy-900)] shadow-md">
                <img
                  src="/images/seed/project-river-city.webp"
                  alt="Dự án căn hộ ven sông"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border-2 border-[var(--surface-card)] bg-[var(--navy-900)] shadow-md">
                <img
                  src="/images/seed/project-garden-villas.webp"
                  alt="Biệt thự sân vườn"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>

          <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--ink-600)]">
            {brandName} giới thiệu dự án, rà soát tin đăng và hỗ trợ pháp lý tại{" "}
            {regions.join(", ")}.
          </p>

          <div>
            <Link
              href="/gioi-thieu"
              className="lgn-btn-sheen inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <span>Tìm hiểu về {brandName}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
