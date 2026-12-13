"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ListingCard, type PublicListingCardItem } from "@/components/public/ListingCard";
import { clampWindowStart } from "@/lib/format";

const VISIBLE_COUNT = 3;

interface HomeListingsCarouselProps {
  listings: PublicListingCardItem[];
  totalCount: number;
}

/**
 * Horizontal showcase for published real-estate listings on the homepage.
 */
export function HomeListingsCarousel({
  listings,
  totalCount,
}: HomeListingsCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [startIndex, setStartIndex] = useState(0);

  const maxStart = Math.max(0, listings.length - VISIBLE_COUNT);
  const safeStart = Math.min(startIndex, maxStart);
  const canPrev = safeStart > 0;
  const canNext = safeStart < maxStart;
  const visibleListings = listings.slice(safeStart, safeStart + VISIBLE_COUNT);

  const stepWindow = (direction: -1 | 1) => {
    setStartIndex((curr) => clampWindowStart(curr, direction, listings.length, VISIBLE_COUNT));
    trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  return (
    <section className="bg-[var(--surface-bg)] py-14 sm:py-20">
      <div className="container-logen">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
            Sản phẩm đang mở ({totalCount})
          </h2>

          <div className="flex items-center gap-3">
            <Link
              href="/san-pham"
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <span>Xem tất cả</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Tin trước"
                disabled={!canPrev}
                onClick={() => stepWindow(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Tin tiếp theo"
                disabled={!canNext}
                onClick={() => stepWindow(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2"
        >
          {visibleListings.map((item) => (
            <div
              key={item.id}
              className="w-[86%] shrink-0 snap-start sm:w-[calc(50%-0.75rem)] lg:w-[calc((100%-3rem)/3)]"
            >
              <ListingCard listing={item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
