"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, MapPin } from "lucide-react";
import { computeScrollProgress, lerp } from "@/lib/home-motion";

interface HomeBrandCollageProps {
  brandName: string;
  regions: string[];
}

/**
 * Renders the asymmetric staggered 4-photo scroll collage on desktop and stacked collage on mobile.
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
      {/* Desktop Asymmetric Sticky Scroll Collage */}
      <section
        ref={sectionRef}
        aria-label={`Giới thiệu ${brandName}`}
        className="relative hidden h-[185svh] bg-[var(--surface-bg)] lg:block"
      >
        <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden pt-16">
          <div className="relative mx-auto flex h-[82svh] max-h-[760px] w-full max-w-[1320px] items-center justify-center px-6">
            {/* Photo 1: Top-Left Anchor (starts centered & large, settles crisp at scale 1) */}
            <div
              className="lgn-collage-photo pointer-events-none absolute left-6 top-[5%] z-20 w-[250px] overflow-hidden rounded-3xl bg-[var(--navy-900)] xl:w-[320px]"
              style={{
                transform: `translate(${lerp(440, 0, phasePhotos)}px, ${lerp(140, 0, phasePhotos)}px) scale(${lerp(1.48, 1, phasePhotos)})`,
              }}
            >
              <img
                src="/images/seed/listing-apt-living.webp"
                alt={`Không gian căn hộ do ${brandName} thẩm định`}
                decoding="async"
                className="aspect-[5/4] w-full object-cover"
              />
              <span
                className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-card)]/90 px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] backdrop-blur-md"
                style={{ opacity: phaseCopy }}
              >
                <MapPin className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                <span>{regionLabel}</span>
              </span>
            </div>

            {/* Photo 2: Bottom-Left Staggered Inward */}
            <div
              className="lgn-collage-photo pointer-events-none absolute left-[5%] bottom-[4%] z-10 w-[216px] overflow-hidden rounded-3xl bg-[var(--navy-900)] xl:left-[7%] xl:w-[264px]"
              style={{
                opacity: lerp(0.16, 1, phasePhotos),
                transform: `translate(${lerp(-80, 0, phasePhotos)}px, ${lerp(64, 0, phasePhotos)}px) rotate(${lerp(6, 0, phasePhotos)}deg) scale(${lerp(0.86, 1, phasePhotos)})`,
              }}
            >
              <img
                src="/images/seed/project-river-city.webp"
                alt="Toàn cảnh khu căn hộ ven sông"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            {/* Photo 3: Top-Right Wide Anchor */}
            <div
              className="lgn-collage-photo pointer-events-none absolute right-6 top-[3%] z-10 w-[240px] overflow-hidden rounded-3xl bg-[var(--navy-900)] xl:w-[296px]"
              style={{
                opacity: lerp(0.16, 1, phasePhotos),
                transform: `translate(${lerp(80, 0, phasePhotos)}px, ${lerp(-56, 0, phasePhotos)}px) rotate(${lerp(-6, 0, phasePhotos)}deg) scale(${lerp(0.86, 1, phasePhotos)})`,
              }}
            >
              <img
                src="/images/seed/project-garden-villas.webp"
                alt="Khu biệt thự sân vườn đã rà soát hồ sơ"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            {/* Photo 4: Bottom-Right Tall Portrait */}
            <div
              className="lgn-collage-photo pointer-events-none absolute right-[4%] bottom-[3%] z-10 w-[184px] overflow-hidden rounded-3xl bg-[var(--navy-900)] xl:right-[6%] xl:w-[228px]"
              style={{
                opacity: lerp(0.16, 1, phasePhotos),
                transform: `translate(${lerp(72, 0, phasePhotos)}px, ${lerp(72, 0, phasePhotos)}px) rotate(${lerp(5, 0, phasePhotos)}deg) scale(${lerp(0.86, 1, phasePhotos)})`,
              }}
            >
              <img
                src="/images/seed/listing-townhouse.webp"
                alt="Nhà phố thương mại kiểm duyệt minh bạch"
                decoding="async"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>

            {/* Center Editorial Copy */}
            <div
              className="relative z-30 max-w-sm text-center xl:max-w-lg"
              style={{
                opacity: phaseCopy,
                transform: `translateY(${lerp(24, 0, phaseCopy)}px)`,
                pointerEvents: phaseCopy > 0.25 ? "auto" : "none",
              }}
            >
              <h2 className="font-display text-4xl font-semibold leading-[1.14] tracking-[-0.03em] text-[var(--navy-900)] xl:text-[3.35rem]">
                Tìm nhà, lo giấy tờ{" "}
                <span className="text-[var(--gold-600)]">cùng một đầu mối</span>
              </h2>
              <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[var(--ink-600)]">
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
          <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
            Tìm nhà, lo giấy tờ{" "}
            <span className="text-[var(--gold-600)]">cùng một đầu mối</span>
          </h2>

          <div className="mx-auto max-w-md">
            <div className="lgn-collage-photo overflow-hidden rounded-3xl bg-[var(--navy-900)]">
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
