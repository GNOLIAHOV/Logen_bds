import Link from "next/link";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";

export interface HomeArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  coverImage: string;
  readingMinutes: number;
}

interface HomeNewsEditorialProps {
  articles: HomeArticleItem[];
}

/**
 * Static editorial portrait news card grid matching the magazine-style home layout.
 */
export function HomeNewsEditorial({ articles }: HomeNewsEditorialProps) {
  return (
    <section className="bg-[var(--surface-bg)] py-14 sm:py-20">
      <div className="container-logen">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
            Tin tức & kinh nghiệm
          </h2>

          <Link
            href="/tin-tuc"
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
          >
            <span>Xem tất cả</span>
          </Link>
        </div>

        <div className="grid-cards-3 mt-8">
          {articles.map((art) => (
            <Link
              key={art.id}
              href={`/tin-tuc/${art.slug}`}
              className="relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-3xl bg-[var(--navy-950)] p-4 shadow-md sm:aspect-[4/5] sm:p-5"
            >
              <div className="absolute inset-0">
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
              </div>

              <div className="relative z-10 -mx-4 -mt-4 sm:-mx-5 sm:-mt-5">
                <span className="inline-block rounded-br-2xl bg-[var(--navy-950)]/90 px-4 py-2 text-xs font-semibold text-[var(--gold-400)]">
                  {ARTICLE_CATEGORY_LABELS[art.category] || art.category}
                </span>
              </div>

              <div className="relative z-10 rounded-2xl bg-[var(--navy-950)]/80 p-4 text-white backdrop-blur-md">
                <p className="text-xs text-white/70">{art.readingMinutes} phút đọc</p>
                <h3 className="mt-1.5 line-clamp-2 font-display text-base font-bold leading-snug text-white">
                  {art.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/80">
                  {art.excerpt}
                </p>
                <p className="mt-2.5 text-xs font-semibold text-[var(--gold-400)]">Đọc bài</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
