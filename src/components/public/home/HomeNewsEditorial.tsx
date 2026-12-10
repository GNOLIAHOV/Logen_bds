"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { ImageCurtain, RevealWords } from "@/components/public/home/HomeMotionPrimitives";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";

export interface HomeArticleItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  coverImage: string;
  readingMinutes: number;
}

interface HomeNewsEditorialProps {
  articles: HomeArticleItem[];
}

/**
 * Editorial portrait news card grid matching the magazine-style home layout.
 */
export function HomeNewsEditorial({ articles }: HomeNewsEditorialProps) {
  return (
    <section className="bg-[var(--surface-bg)] py-14 sm:py-20">
      <div className="container-logen">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <RevealWords
            text="Tin tức & kinh nghiệm"
            as="h2"
            className="font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl"
          />

          <Link
            href="/tin-tuc"
            className="lgn-btn-sheen inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
          >
            <span>Xem tất cả</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid-cards-3 mt-8">
          {articles.map((art) => (
            <Link
              key={art.id}
              href={`/tin-tuc/${art.slug}`}
              className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-3xl bg-[var(--navy-950)] p-4 shadow-md transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-lg sm:aspect-[4/5] sm:p-5"
            >
              <ImageCurtain className="absolute inset-0">
                <img
                  src={art.coverImage}
                  alt={art.title}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: "var(--card-news-scrim)" }}
                  aria-hidden="true"
                />
              </ImageCurtain>

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="rounded-full bg-[var(--navy-950)]/85 px-3 py-1 text-xs font-semibold text-[var(--gold-400)] backdrop-blur-md">
                  {ARTICLE_CATEGORY_LABELS[art.category] || art.category}
                </span>
                <span className="rounded-full bg-[var(--navy-950)]/75 px-2.5 py-1 text-xs text-white/85 backdrop-blur-md">
                  {art.readingMinutes} phút đọc
                </span>
              </div>

              <div className="relative z-10 rounded-2xl bg-[var(--navy-950)]/80 p-4 text-white backdrop-blur-md">
                <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-white">
                  {art.title}
                </h3>
                <p className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-400)]">
                  <span>Đọc bài</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
