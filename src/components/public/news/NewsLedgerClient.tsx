"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";
import { formatArticleDateParts, NEWS_CATEGORIES } from "@/lib/news-helpers";

export interface NewsLedgerItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  coverImage: string;
  readingMinutes: number;
  publishedAtIso: string;
}

interface NewsLedgerClientProps {
  articles: NewsLedgerItem[];
  activeCategory: string;
}

const PAGE_SIZE = 6;

/**
 * Sticky left category filter + chronological editorial ledger for /tin-tuc.
 */
export function NewsLedgerClient({
  articles,
  activeCategory,
}: NewsLedgerClientProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory]);

  const visibleItems = articles.slice(0, visibleCount);
  const remaining = articles.length - visibleItems.length;
  const activeLabel =
    ARTICLE_CATEGORY_LABELS[activeCategory] || "Bài viết theo ngày";

  return (
    <section
      id="bai-viet-theo-ngay"
      className="scroll-mt-24 grid gap-8 lg:grid-cols-12 lg:items-start"
    >
      <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
            {activeLabel}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--ink-600)]">
            Bài mới nhất ở trên cùng ({articles.length} bài).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/tin-tuc#bai-viet-theo-ngay"
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              !activeCategory
                ? "bg-[var(--navy-900)] text-white"
                : "bg-[var(--surface-card)] text-[var(--ink-700)] shadow-sm hover:bg-[var(--gold-100)]"
            }`}
          >
            Tất cả
          </Link>
          {NEWS_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/tin-tuc?chuyen_muc=${cat.id}#bai-viet-theo-ngay`}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeCategory === cat.id
                  ? "bg-[var(--navy-900)] text-white"
                  : "bg-[var(--surface-card)] text-[var(--ink-700)] shadow-sm hover:bg-[var(--gold-100)]"
              }`}
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-6 lg:col-span-8 xl:col-span-9">
        {visibleItems.length === 0 ? (
          <div className="rounded-2xl bg-[var(--surface-card)] p-10 text-center shadow-sm">
            <p className="font-display text-lg font-bold text-[var(--navy-900)]">
              Chưa có bài viết trong chuyên mục này
            </p>
            <Link
              href="/tin-tuc#bai-viet-theo-ngay"
              className="mt-4 inline-block whitespace-nowrap rounded-full bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white"
            >
              Xem tất cả bài viết
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {visibleItems.map((art) => {
              const dateParts = formatArticleDateParts(art.publishedAtIso);
              const cover = art.coverImage || "/images/seed/news-architecture.webp";
              return (
                <article
                  key={art.id}
                  className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:gap-6"
                >
                  <div className="flex shrink-0 items-baseline gap-2 sm:w-24 sm:flex-col sm:gap-0.5">
                    <span className="font-display text-2xl font-semibold tracking-tight text-[var(--navy-900)] sm:text-3xl">
                      {dateParts.day}
                    </span>
                    <span className="text-xs text-[var(--ink-600)]">
                      {dateParts.monthLabel} {dateParts.year}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-semibold text-[var(--gold-600)]">
                        {ARTICLE_CATEGORY_LABELS[art.category] || art.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--ink-600)]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{art.readingMinutes} phút đọc</span>
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold leading-snug text-[var(--navy-900)]">
                      <Link
                        href={`/tin-tuc/${art.slug}`}
                        className="block hover:text-[var(--gold-600)]"
                      >
                        {art.title}
                      </Link>
                    </h3>

                    <p className="line-clamp-2 text-sm leading-relaxed text-[var(--ink-600)]">
                      {art.excerpt}
                    </p>
                  </div>

                  <Link
                    href={`/tin-tuc/${art.slug}`}
                    className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)] sm:w-44"
                  >
                    <img
                      src={cover}
                      alt={art.title}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        {remaining > 0 && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="whitespace-nowrap rounded-full bg-[var(--navy-900)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
            >
              Xem thêm bài viết ({remaining} bài)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
