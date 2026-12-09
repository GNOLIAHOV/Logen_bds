import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";
import { prisma } from "@/lib/db";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tin tức & Kinh nghiệm",
  description: "Phân tích thị trường, hướng dẫn pháp lý và kinh nghiệm mua thuê nhà đất.",
};

const CATEGORIES = [
  { id: "", label: "Tất cả" },
  { id: "THI_TRUONG", label: "Thị trường" },
  { id: "PHAP_LY", label: "Pháp lý và thủ tục" },
  { id: "KINH_NGHIEM", label: "Kinh nghiệm mua thuê" },
];

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const activeCat = typeof sp.chuyen_muc === "string" ? sp.chuyen_muc : "";

  const articles = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      ...(activeCat ? { category: activeCat } : {}),
    },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
  });

  const featured = articles[0] || null;
  const rest = articles.slice(1);

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
            Tin tức bất động sản{" "}
            <span className="text-[var(--gold-600)]">thị trường & pháp lý</span>
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-600)] sm:text-base">
            Tổng hợp bài viết thực tế về hạ tầng, giấy tờ nhà đất và kinh nghiệm giao dịch.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id || "all"}
              href={cat.id ? `/tin-tuc?chuyen_muc=${cat.id}` : "/tin-tuc"}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                activeCat === cat.id
                  ? "bg-[var(--navy-900)] text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
              }`}
            >
              {cat.label}
            </Link>
          ))}
        </div>

        {featured ? (
          <>
            {/* Featured Lead Article Banner with Frosted Summary Card */}
            <article className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)]">
              <Link href={`/tin-tuc/${featured.slug}`} className="block">
                <div className="aspect-[16/10] w-full overflow-hidden sm:aspect-[21/9]">
                  <img
                    src={featured.coverImage}
                    alt={featured.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </Link>
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy-950)]/85 via-[var(--navy-950)]/20 to-transparent"
                aria-hidden="true"
              />

              <span className="absolute top-4 left-4 rounded-full bg-[var(--surface-card)]/90 px-3 py-1 text-xs font-semibold text-[var(--navy-900)]">
                Bài nổi bật
              </span>

              <div className="p-5 sm:absolute sm:bottom-5 sm:left-5 sm:max-w-xl sm:rounded-2xl sm:bg-[var(--navy-950)]/85 sm:p-6 sm:backdrop-blur-md">
                <div className="flex flex-wrap items-center gap-3 text-xs text-white/80">
                  <span className="rounded-full bg-[var(--surface-card)]/15 px-3 py-1 font-semibold text-[var(--gold-400)]">
                    {ARTICLE_CATEGORY_LABELS[featured.category] || featured.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {featured.readingMinutes} phút đọc
                  </span>
                </div>
                <h2 className="mt-3 font-display text-xl font-bold leading-snug text-white sm:text-2xl">
                  <Link href={`/tin-tuc/${featured.slug}`} className="hover:text-[var(--gold-400)]">
                    {featured.title}
                  </Link>
                </h2>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/80">
                  {featured.excerpt}
                </p>
                <Link
                  href={`/tin-tuc/${featured.slug}`}
                  className="mt-4 inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-4 py-2 text-xs font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
                >
                  <span>Đọc bài viết</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {rest.length > 0 && (
              <div className="grid-cards-3">
                {rest.map((art) => (
                  <article
                    key={art.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm transition-shadow hover:border-[var(--gold-500)]/60 hover:shadow-md"
                  >
                    <Link
                      href={`/tin-tuc/${art.slug}`}
                      className="aspect-[16/10] w-full overflow-hidden bg-[var(--surface-muted)]"
                    >
                      <img
                        src={art.coverImage}
                        alt={art.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between text-xs text-[var(--ink-600)]">
                          <span className="font-semibold text-[var(--gold-600)]">
                            {ARTICLE_CATEGORY_LABELS[art.category] || art.category}
                          </span>
                          <span>{art.readingMinutes} phút đọc</span>
                        </div>
                        <h3 className="mt-2 font-display text-base font-bold leading-snug text-[var(--ink-900)]">
                          <Link
                            href={`/tin-tuc/${art.slug}`}
                            className="block hover:text-[var(--navy-700)]"
                          >
                            {art.title}
                          </Link>
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-600)]">
                          {art.excerpt}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-10 text-center">
            <p className="font-display text-lg font-bold text-[var(--navy-900)]">
              Chưa có bài viết nào trong chuyên mục này
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
