import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatArticleDateParts } from "@/lib/news-helpers";

export interface RelatedArticleCardItem {
  id: string;
  slug: string;
  title: string;
  coverImage: string;
  readingMinutes: number;
  publishedAt: Date | null;
  createdAt: Date;
}

interface NewsRelatedGridProps {
  articles: RelatedArticleCardItem[];
  category: string;
}

/**
 * Asymmetric 3-card related articles band (1 tall featured card + 2 horizontal stacked cards).
 */
export function NewsRelatedGrid({ articles, category }: NewsRelatedGridProps) {
  if (articles.length === 0) return null;

  const [lead, ...others] = articles;
  const leadDate = formatArticleDateParts(lead.publishedAt || lead.createdAt);

  return (
    <section className="space-y-6 border-t border-[var(--border-subtle)] pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)]">
          Bài viết cùng chuyên mục
        </h2>
        <Link
          href={`/tin-tuc?chuyen_muc=${category}#bai-viet-theo-ngay`}
          className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
        >
          <span>Xem tất cả</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <article className="relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-3xl bg-[var(--navy-950)] p-5 shadow-md lg:col-span-7 lg:min-h-[380px]">
          <img
            src={lead.coverImage || "/images/seed/news-architecture.webp"}
            alt={lead.title}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: "var(--card-news-scrim)" }}
            aria-hidden="true"
          />
          <Link
            href={`/tin-tuc/${lead.slug}`}
            aria-label={lead.title}
            className="absolute inset-0 z-10"
          >
            <span className="sr-only">{lead.title}</span>
          </Link>

          <div className="relative z-0 rounded-2xl bg-[var(--navy-950)]/85 p-5 text-white">
            <p className="text-xs text-white/75">
              {leadDate.fullDate} · {lead.readingMinutes} phút đọc
            </p>
            <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-white sm:text-xl">
              {lead.title}
            </h3>
          </div>
        </article>

        <div className="grid gap-5 lg:col-span-5">
          {others.map((art) => {
            const d = formatArticleDateParts(art.publishedAt || art.createdAt);
            return (
              <article
                key={art.id}
                className="flex items-center gap-4 rounded-2xl bg-[var(--surface-card)] p-4 shadow-md"
              >
                <Link
                  href={`/tin-tuc/${art.slug}`}
                  className="aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)] sm:w-32"
                >
                  <img
                    src={art.coverImage || "/images/seed/news-architecture.webp"}
                    alt={art.title}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs text-[var(--ink-600)]">{d.fullDate}</p>
                  <h3 className="font-display text-sm font-bold leading-snug text-[var(--navy-900)] sm:text-base">
                    <Link
                      href={`/tin-tuc/${art.slug}`}
                      className="line-clamp-2 hover:text-[var(--gold-600)]"
                    >
                      {art.title}
                    </Link>
                  </h3>
                  <p className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-600)]">
                    <span>{art.readingMinutes} phút đọc</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
