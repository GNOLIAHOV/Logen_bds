import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";
import { NewsCrossPromoBand } from "@/components/public/news/NewsCrossPromoBand";
import {
  NewsLedgerClient,
  type NewsLedgerItem,
} from "@/components/public/news/NewsLedgerClient";
import { NewsTopicBento } from "@/components/public/news/NewsTopicBento";
import { prisma } from "@/lib/db";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";
import { formatArticleDateParts, normalizeArticleCategory } from "@/lib/news-helpers";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tin tức & Kinh nghiệm",
  description: "Phân tích thị trường, hướng dẫn pháp lý và kinh nghiệm mua thuê nhà đất.",
};

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, settings, allArticles] = await Promise.all([
    searchParams,
    getSiteSettings(),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const activeCat = normalizeArticleCategory(
    typeof sp.chuyen_muc === "string" ? sp.chuyen_muc : "",
  );

  const countsByCategory: Record<string, number> = {};
  for (const art of allArticles) {
    countsByCategory[art.category] = (countsByCategory[art.category] || 0) + 1;
  }

  const filtered = activeCat
    ? allArticles.filter((a) => a.category === activeCat)
    : allArticles;

  const featured = allArticles[0] || null;
  const ledgerSource =
    !activeCat && allArticles.length > 1 ? allArticles.slice(1) : filtered;

  const ledgerItems: NewsLedgerItem[] = ledgerSource.map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    category: a.category,
    excerpt: a.excerpt,
    coverImage: a.coverImage,
    readingMinutes: a.readingMinutes,
    publishedAtIso: (a.publishedAt || a.createdAt).toISOString(),
  }));

  const featuredDate = featured
    ? formatArticleDateParts(featured.publishedAt || featured.createdAt)
    : null;
  const regionLabel = settings.regions.join(", ");

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-14 sm:space-y-16">
        {/* 1. Magazine Header + Featured Lead Article */}
        <section className="space-y-6">
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--navy-900)] sm:text-5xl">
              Tin tức nhà đất{" "}
              <span className="block text-[var(--gold-600)]">{regionLabel}</span>
            </h1>
          </div>

          {featured ? (
            <article className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] shadow-lg">
              <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[21/9]">
                <img
                  src={featured.coverImage || "/images/seed/news-architecture.webp"}
                  alt={featured.title}
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: "var(--card-news-scrim)" }}
                  aria-hidden="true"
                />
              </div>

              <span className="absolute top-4 left-4 z-10 rounded-full bg-[var(--surface-card)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)] shadow-sm">
                Bài dẫn
              </span>

              <div className="relative z-10 p-5 sm:absolute sm:bottom-5 sm:left-5 sm:max-w-xl sm:rounded-2xl sm:bg-[var(--navy-950)]/90 sm:p-6">
                <div className="flex flex-wrap items-center gap-3 text-xs text-white/80">
                  <span className="rounded-full bg-[var(--navy-800)] px-3 py-1 font-semibold text-[var(--gold-400)]">
                    {ARTICLE_CATEGORY_LABELS[featured.category] || featured.category}
                  </span>
                  {featuredDate && <span>{featuredDate.fullDate}</span>}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{featured.readingMinutes} phút đọc</span>
                  </span>
                </div>

                <h2 className="mt-3 font-display text-xl font-bold leading-snug text-white sm:text-2xl">
                  <Link
                    href={`/tin-tuc/${featured.slug}`}
                    className="hover:text-[var(--gold-400)]"
                  >
                    {featured.title}
                  </Link>
                </h2>

                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/80">
                  {featured.excerpt}
                </p>

                <Link
                  href={`/tin-tuc/${featured.slug}`}
                  className="mt-4 inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-4 py-2 text-xs font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
                >
                  <span>Đọc bài viết</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ) : (
            <div className="rounded-2xl bg-[var(--surface-card)] p-10 text-center shadow-sm">
              <p className="font-display text-lg font-bold text-[var(--navy-900)]">
                Chưa có bài viết nào được xuất bản
              </p>
            </div>
          )}
        </section>

        {/* 2. Topic Bento */}
        <NewsTopicBento
          activeCategory={activeCat}
          countsByCategory={countsByCategory}
        />

        {/* 3. Chronological Editorial Ledger */}
        <NewsLedgerClient articles={ledgerItems} activeCategory={activeCat} />

        {/* 4. Cross-Link Dual Promo */}
        <NewsCrossPromoBand />
      </div>
    </div>
  );
}
