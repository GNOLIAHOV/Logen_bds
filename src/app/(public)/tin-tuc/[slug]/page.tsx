import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { LeadForm } from "@/components/public/LeadForm";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { prisma } from "@/lib/db";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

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
  const article = await getArticleBySlug(slug);
  if (!article || article.status !== "PUBLISHED") notFound();

  const related = await prisma.article.findMany({
    where: { status: "PUBLISHED", id: { not: article.id } },
    orderBy: [{ publishedAt: "desc" }],
    take: 3,
  });

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-600)]">
          <Link href="/" className="hover:text-[var(--navy-900)]">Trang chủ</Link>
          <span>/</span>
          <Link href="/tin-tuc" className="hover:text-[var(--navy-900)]">Tin tức</Link>
          <span>/</span>
          <span className="font-medium text-[var(--ink-900)]">{article.title}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <article className="min-w-0 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full bg-[var(--gold-100)] px-3 py-1 font-semibold text-[var(--navy-900)]">
                {ARTICLE_CATEGORY_LABELS[article.category] || article.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--ink-600)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {article.readingMinutes} phút đọc
              </span>
            </div>

            <h1 className="mt-4 font-display text-2xl font-extrabold leading-snug text-[var(--navy-900)] sm:text-3xl">
              {article.title}
            </h1>
            <p className="mt-3 text-base font-medium leading-relaxed text-[var(--ink-600)]">
              {article.excerpt}
            </p>

            <div className="my-6 aspect-[16/9] overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
              <img
                src={article.coverImage}
                alt={article.title}
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>

            <MarkdownContent content={article.content} />
          </article>

          <aside className="space-y-6">
            <LeadForm
              defaultType="CONSULTATION"
              defaultTopic="Tư vấn pháp lý"
              sourcePath={`/tin-tuc/${article.slug}`}
              heading="Cần giải đáp thêm về chủ đề này?"
              subtitle="Để lại thông tin để chuyên viên trao đổi trực tiếp theo trường hợp cụ thể của bạn."
              showPreferredDate={false}
            />

            {related.length > 0 && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
                <h2 className="font-display text-base font-bold text-[var(--navy-900)]">
                  Bài viết liên quan
                </h2>
                <ul className="mt-4 space-y-3">
                  {related.map((r) => (
                    <li key={r.id} className="border-b border-[var(--border-subtle)] pb-3 last:border-b-0 last:pb-0">
                      <Link
                        href={`/tin-tuc/${r.slug}`}
                        className="block text-sm font-semibold text-[var(--ink-900)] hover:text-[var(--navy-700)]"
                      >
                        {r.title}
                      </Link>
                      <p className="mt-1 text-xs text-[var(--ink-600)]">{r.readingMinutes} phút đọc</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
