import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { prisma } from "@/lib/db";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tin tức & Kinh nghiệm",
  description: "Phân tích thị trường, hướng dẫn pháp lý và kinh nghiệm mua thuê bất động sản.",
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
          <p className="text-xs font-semibold text-[var(--gold-600)]">Thư viện kiến thức</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
            Tin tức thị trường & kinh nghiệm giao dịch
          </h1>
          <p className="mt-2.5 text-sm text-[var(--ink-600)] sm:text-base">
            Tổng hợp bài phân tích thực tế về hạ tầng, thủ tục pháp lý và cách tính toán dòng tiền an toàn.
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
                  : "border border-[var(--border-subtle)] bg-white text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
              }`}
            >
              {cat.label}
            </Link>
          ))}
        </div>

        {featured ? (
          <>
            {/* Featured Lead Article */}
            <article className="grid overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-white shadow-sm lg:grid-cols-[1.2fr_1fr]">
              <Link
                href={`/tin-tuc/${featured.slug}`}
                className="aspect-[16/10] w-full overflow-hidden bg-[var(--surface-muted)] lg:aspect-auto lg:h-full"
              >
                <img
                  src={featured.coverImage}
                  alt={featured.title}
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="rounded-full bg-[var(--gold-100)] px-3 py-1 font-semibold text-[var(--navy-900)]">
                      {ARTICLE_CATEGORY_LABELS[featured.category] || featured.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--ink-600)]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {featured.readingMinutes} phút đọc
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold leading-snug text-[var(--navy-900)]">
                    <Link href={`/tin-tuc/${featured.slug}`} className="hover:text-[var(--navy-700)]">
                      {featured.title}
                    </Link>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-600)]">
                    {featured.excerpt}
                  </p>
                </div>

                <Link
                  href={`/tin-tuc/${featured.slug}`}
                  className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
                >
                  <span>Đọc bài viết</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {rest.length > 0 && (
              <div className="grid-cards-3">
                {rest.map((art) => (
                  <article
                    key={art.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm"
                  >
                    <Link
                      href={`/tin-tuc/${art.slug}`}
                      className="aspect-[16/10] w-full overflow-hidden bg-[var(--surface-muted)]"
                    >
                      <img
                        src={art.coverImage}
                        alt={art.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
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
                            className="hover:text-[var(--navy-700)]"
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
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-10 text-center">
            <p className="font-display text-lg font-bold text-[var(--navy-900)]">
              Chưa có bài viết nào trong chuyên mục này
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
