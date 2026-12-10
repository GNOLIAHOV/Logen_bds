"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { RevealWords } from "@/components/public/home/HomeMotionPrimitives";
import { formatPriceMillion, PROJECT_STATUS_LABELS, safeParseJsonArray } from "@/lib/format";
import { getNextSlideIndex } from "@/lib/home-motion";

export interface HomeFeaturedProjectItem {
  id: string;
  slug: string;
  name: string;
  region: string;
  district: string;
  propertyType: string;
  status: string;
  priceFromMillion: number | null;
  priceLabel: string | null;
  areaScale: string;
  legalStatus: string;
  summary: string;
  imagesJson: string;
}

interface HomeFeaturedProjectsSliderProps {
  projects: HomeFeaturedProjectItem[];
  totalCount: number;
}

/**
 * Asymmetric 2-column featured project showcase with autoplay progress bar and clip-path wipe.
 */
export function HomeFeaturedProjectsSlider({
  projects,
  totalCount,
}: HomeFeaturedProjectsSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (projects.length <= 1 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((curr) => {
        setPrevIndex(curr);
        return getNextSlideIndex(curr, 1, projects.length);
      });
    }, 6500);

    return () => window.clearInterval(timer);
  }, [paused, projects.length]);

  if (projects.length === 0) return null;

  const active = projects[activeIndex] ?? projects[0];
  const previous = projects[prevIndex] ?? active;

  const getCover = (project: HomeFeaturedProjectItem) => {
    const imgs = safeParseJsonArray<string>(project.imagesJson);
    return imgs[0] || "/images/seed/project-river-city.webp";
  };

  const goTo = (nextIndex: number) => {
    if (nextIndex === activeIndex) return;
    setPrevIndex(activeIndex);
    setActiveIndex(nextIndex);
  };

  const stepSlide = (delta: number) => {
    const next = getNextSlideIndex(activeIndex, delta, projects.length);
    goTo(next);
  };

  const priceDisplay =
    active.priceLabel ||
    (active.priceFromMillion ? `Từ ${formatPriceMillion(active.priceFromMillion, "BUY")}` : "Đang cập nhật");

  return (
    <section
      className="border-y border-[var(--border-subtle)] bg-[var(--surface-card)] py-14 sm:py-20"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      data-paused={paused}
    >
      <div className="container-logen">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <RevealWords
            text={`Dự án nổi bật (${totalCount})`}
            as="h2"
            className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl"
          />
          <Link
            href="/du-an"
            className="inline-flex whitespace-nowrap items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
          >
            <span>Xem tất cả dự án</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.42fr_1fr] lg:gap-12">
          {/* Left Media Slider */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[var(--navy-950)] shadow-lg">
            <img
              src={getCover(previous)}
              alt={previous.name}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <img
              key={active.id}
              src={getCover(active)}
              alt={active.name}
              decoding="async"
              className="lgn-slide-wipe relative z-10 h-full w-full object-cover"
            />

            {projects.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Dự án trước"
                  onClick={() => stepSlide(-1)}
                  className="absolute left-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--navy-950)]/75 text-white backdrop-blur-md transition-colors hover:bg-[var(--navy-950)]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Dự án tiếp theo"
                  onClick={() => stepSlide(1)}
                  className="absolute right-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--navy-950)]/75 text-white backdrop-blur-md transition-colors hover:bg-[var(--navy-950)]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>

                <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[var(--navy-950)]/70 px-3 py-2 backdrop-blur-md">
                  {projects.map((proj, index) => {
                    const isCurrent = index === activeIndex;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        aria-label={`Xem dự án ${proj.name}`}
                        aria-current={isCurrent ? "true" : undefined}
                        onClick={() => goTo(index)}
                        className={`relative h-2 overflow-hidden rounded-full transition-colors ${
                          isCurrent ? "w-10 bg-white/30" : "w-2 bg-white/45 hover:bg-white/75"
                        }`}
                      >
                        {isCurrent && (
                          <span
                            key={`bar-${active.id}`}
                            className="lgn-autoplay-bar absolute inset-0 rounded-full bg-[var(--gold-400)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Right Project Details */}
          <div className="space-y-5">
            <span className="inline-flex rounded-full bg-[var(--gold-100)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)]">
              {PROJECT_STATUS_LABELS[active.status] || active.status}
            </span>

            <div>
              <h3 className="font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl">
                {active.name}
              </h3>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--ink-600)]">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
                <span>
                  {active.district}, {active.region}
                </span>
              </p>
            </div>

            <p className="line-clamp-3 text-sm leading-relaxed text-[var(--ink-700)]">
              {active.summary}
            </p>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-muted)] p-3.5">
                <p className="text-xs text-[var(--ink-600)]">Mức giá</p>
                <p className="mt-1 font-display text-sm font-bold text-[var(--navy-900)]">
                  {priceDisplay}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--surface-muted)] p-3.5">
                <p className="text-xs text-[var(--ink-600)]">Quy mô</p>
                <p className="mt-1 line-clamp-1 font-display text-sm font-bold text-[var(--navy-900)]">
                  {active.areaScale || "Đang cập nhật"}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--surface-muted)] p-3.5">
                <p className="text-xs text-[var(--ink-600)]">Pháp lý</p>
                <p className="mt-1 line-clamp-1 font-display text-sm font-bold text-[var(--navy-900)]">
                  {active.legalStatus}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={`/du-an/${active.slug}`}
                className="lgn-btn-sheen inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
              >
                <span>Xem chi tiết</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/du-an"
                className="inline-flex whitespace-nowrap items-center gap-1 border-b border-[var(--navy-900)] pb-0.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
              >
                <span>Danh mục dự án</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
