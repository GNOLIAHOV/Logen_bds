"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ListingCard, type PublicListingCardItem } from "@/components/public/ListingCard";
import { RevealWords, useInViewOnce } from "@/components/public/home/HomeMotionPrimitives";

interface HomeListingsCarouselProps {
  listings: PublicListingCardItem[];
  totalCount: number;
}

/**
 * Horizontal snap-scroll showcase for published real-estate listings on the homepage.
 */
export function HomeListingsCarousel({
  listings,
  totalCount,
}: HomeListingsCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const trackVisible = useInViewOnce(trackRef);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(listings.length > 1);

  const syncScrollControls = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 12);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 12);
  }, []);

  useEffect(() => {
    syncScrollControls();
    window.addEventListener("resize", syncScrollControls, { passive: true });
    return () => window.removeEventListener("resize", syncScrollControls);
  }, [syncScrollControls]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.85));
    el.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <section className="bg-[var(--surface-bg)] py-14 sm:py-20">
      <div className="container-logen">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <RevealWords
              text={`Sản phẩm đang mở (${totalCount})`}
              as="h2"
              className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl"
            />
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/san-pham"
              className="lgn-btn-sheen inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
            >
              <span>Xem tất cả</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Tin trước"
                disabled={!canPrev}
                onClick={() => scrollByStep(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Tin tiếp theo"
                disabled={!canNext}
                onClick={() => scrollByStep(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          onScroll={syncScrollControls}
          className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2"
        >
          {listings.map((item) => (
            <div
              key={item.id}
              data-visible={trackVisible}
              className="lgn-curtain w-[86%] shrink-0 snap-start sm:w-[calc(50%-0.75rem)] lg:w-[calc((100%-3rem)/3)]"
            >
              <ListingCard listing={item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
