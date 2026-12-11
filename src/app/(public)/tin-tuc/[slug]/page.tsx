import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { LeadForm } from "@/components/public/LeadForm";
import { NewsRelatedGrid } from "@/components/public/news/NewsRelatedGrid";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { prisma } from "@/lib/db";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";
import {
  extractArticleKeyTakeaways,
  formatArticleDateParts,
  getRelatedServiceByCategory,
} from "@/lib/news-helpers";
import { getCachedPublicArticles } from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const articles = await getCachedPublicArticles();
    return articles.map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

const getArticleBySlug = cache(async (slug: string) => {
  return prisma.article.findUnique({ where: { slug } });
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const art = await getArticleBySlug(slug);
  if (!art || art.status !== "PUBLISHED") return { title: "Không tìm thấy bài viết" };
  return { title: art.title, description: art.excerpt };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, article] = await Promise.all([
    getSiteSettings(),
    getArticleBySlug(slug),
  ]);
  if (!article || article.status !== "PUBLISHED") notFound();

  const sameCatRelated = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: article.id },
      category: article.category,
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 3,
  });

  let related = sameCatRelated;
  if (sameCatRelated.length < 3) {
    const fallback = await prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        id: { notIn: [article.id, ...sameCatRelated.map((r) => r.id)] },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3 - sameCatRelated.length,
    });
    related = [...sameCatRelated, ...fallback];
  }

  const categoryLabel = ARTICLE_CATEGORY_LABELS[article.category] || article.category;
  const dateParts = formatArticleDateParts(article.publishedAt || article.createdAt);
  const takeaways = extractArticleKeyTakeaways(article.content, article.excerpt, 4);
  const relatedService = getRelatedServiceByCategory(article.category);
  const brandInitial = settings.brandName.trim().charAt(0).toUpperCase() || "L";

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-12">
        {/* 1. Magazine Header + Cover Image */}
        <section className="space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-600)]"
          >
            <Link href="/" className="whitespace-nowrap hover:text-[var(--navy-900)]">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/tin-tuc" className="whitespace-nowrap hover:text-[var(--navy-900)]">
              Tin tức
            </Link>
            <span>/</span>
            <Link
              href={`/tin-tuc?chuyen_muc=${article.category}#bai-viet-theo-ngay`}
              className="whitespace-nowrap font-semibold text-[var(--gold-600)] hover:text-[var(--navy-900)]"
            >
              {categoryLabel}
            </Link>
          </nav>

          <h1 className="max-w-4xl font-display text-3xl font-semibold leading-[1.18] tracking-[-0.03em] text-[var(--navy-900)] sm:text-5xl">
            {article.title}
          </h1>

          <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-end lg:gap-12">
            <p className="text-base leading-relaxed text-[var(--ink-600)] sm:text-lg">
              {article.excerpt}
            </p>

            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4 lg:border-t-0 lg:pt-0">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--navy-900)] font-display text-sm font-bold text-[var(--gold-400)]">
                  {brandInitial}
                </span>
                <div>
                  <p className="text-sm font-bold text-[var(--navy-900)]">
                    Ban biên tập {settings.brandName}
                  </p>
                  <p className="text-xs text-[var(--ink-600)]">Chuyên mục {categoryLabel}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--ink-600)]">
                <span>{dateParts.fullDate}</span>
                <span>{article.readingMinutes} phút đọc</span>
              </div>
            </div>
          </div>

          <div className="aspect-[16/9] overflow-hidden rounded-3xl bg-[var(--surface-muted)] shadow-lg">
            <img
              src={article.coverImage || "/images/seed/news-architecture.webp"}
              alt={article.title}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        {/* 2. Article Body + Sticky Sidebar */}
        <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12">
          <div className="min-w-0 space-y-10">
            <article className="min-w-0">
              <MarkdownContent content={article.content} />
            </article>

            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[var(--surface-slate)] p-5 sm:flex-row sm:items-center">
              <div>
                <p className="font-display text-base font-bold text-[var(--navy-900)]">
                  Trường hợp của bạn khác với bài viết?
                </p>
                <p className="mt-1 text-xs text-[var(--ink-600)] sm:text-sm">
                  Gửi thông tin bên dưới để {settings.brandName} rà soát theo đúng hồ sơ của bạn.
                </p>
              </div>
              <a
                href="#tu-van-bai-viet"
                className="inline-flex w-fit shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
              >
                <span>Nhận tư vấn</span>
                <ChevronRight className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
              </a>
            </div>

            <LeadForm
              sectionId="tu-van-bai-viet"
              defaultType="CONSULTATION"
              defaultTopic="Tư vấn pháp lý"
              sourcePath={`/tin-tuc/${article.slug}`}
              heading="Cần giải đáp thêm về chủ đề này?"
              subtitle="Để lại thông tin để chuyên viên trao đổi trực tiếp theo trường hợp cụ thể của bạn."
              showPreferredDate={false}
            />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24">
            {takeaways.length > 0 && (
              <div className="rounded-2xl bg-[var(--surface-card)] p-6 shadow-md">
                <h2 className="font-display text-sm font-bold text-[var(--gold-600)]">
                  Ý chính
                </h2>
                <ul className="mt-4 divide-y divide-[var(--border-subtle)] text-sm text-[var(--ink-700)]">
                  {takeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 py-3 first:pt-0 last:pb-0">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-600)]"
                        aria-hidden="true"
                      />
                      <span className="leading-snug">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="relative overflow-hidden rounded-2xl bg-[var(--navy-950)] p-6 text-white shadow-md">
              <img
                src={relatedService.image}
                alt={relatedService.title}
                decoding="async"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy-950)] via-[var(--navy-950)]/80 to-[var(--navy-950)]/60"
                aria-hidden="true"
              />
              <div className="relative z-10 space-y-3">
                <p className="text-xs font-semibold text-[var(--gold-400)]">Hỗ trợ liên quan</p>
                <h2 className="font-display text-lg font-bold text-white">
                  {relatedService.title}
                </h2>
                <p className="text-xs leading-relaxed text-white/80">
                  {relatedService.subtitle}
                </p>
                <div className="pt-2">
                  <Link
                    href={relatedService.href}
                    className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-4 py-2 text-xs font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
                  >
                    <span>{relatedService.ctaLabel}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {/* 3. Asymmetric Related Articles Grid */}
        <NewsRelatedGrid articles={related} category={article.category} />
      </div>
    </div>
  );
}
