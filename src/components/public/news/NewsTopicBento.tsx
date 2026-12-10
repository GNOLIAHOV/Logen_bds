import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NEWS_CATEGORIES, type NewsCategoryMeta } from "@/lib/news-helpers";

interface NewsTopicBentoProps {
  activeCategory: string;
  countsByCategory: Record<string, number>;
}

function TopicCard({
  cat,
  count,
  isActive,
  tall,
}: {
  cat: NewsCategoryMeta;
  count: number;
  isActive: boolean;
  tall?: boolean;
}) {
  return (
    <article
      className={`relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[var(--navy-950)] p-6 text-white shadow-md ${
        tall ? "min-h-[300px] lg:min-h-[420px]" : "min-h-[200px]"
      } ${isActive ? "ring-2 ring-[var(--gold-500)]" : ""}`}
    >
      <img
        src={cat.image}
        alt={cat.label}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--card-news-scrim)" }}
        aria-hidden="true"
      />

      <Link
        href={`/tin-tuc?chuyen_muc=${cat.id}#bai-viet-theo-ngay`}
        aria-label={`Xem chuyên mục ${cat.label}`}
        className="absolute inset-0 z-10"
      >
        <span className="sr-only">{cat.label}</span>
      </Link>

      <div className="relative z-0 flex items-center justify-between gap-2">
        <span className="rounded-full bg-[var(--navy-950)]/80 px-3 py-1 text-xs font-semibold text-[var(--gold-400)]">
          {count} bài viết
        </span>
      </div>

      <div className="relative z-0 flex items-end justify-between gap-4 pt-10">
        <div>
          <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
            {cat.label}
          </h3>
          <p className="mt-1.5 line-clamp-2 max-w-md text-xs leading-relaxed text-white/80 sm:text-sm">
            {cat.summary}
          </p>
        </div>

        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--navy-950)]/85 text-[var(--gold-400)] shadow-sm"
          aria-hidden="true"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

/**
 * Asymmetric 3-topic editorial bento grid linking directly to category views in /tin-tuc.
 */
export function NewsTopicBento({
  activeCategory,
  countsByCategory,
}: NewsTopicBentoProps) {
  const [market, legal, experience] = NEWS_CATEGORIES;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
          Bài viết theo chủ đề
        </h2>
        {activeCategory && (
          <Link
            href="/tin-tuc#bai-viet-theo-ngay"
            className="whitespace-nowrap text-xs font-semibold text-[var(--gold-600)] hover:text-[var(--navy-900)]"
          >
            Xem tất cả chủ đề
          </Link>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <TopicCard
            cat={market}
            count={countsByCategory[market.id] || 0}
            isActive={activeCategory === market.id}
            tall
          />
        </div>

        <div className="grid gap-5 lg:col-span-6">
          <TopicCard
            cat={legal}
            count={countsByCategory[legal.id] || 0}
            isActive={activeCategory === legal.id}
          />
          <TopicCard
            cat={experience}
            count={countsByCategory[experience.id] || 0}
            isActive={activeCategory === experience.id}
          />
        </div>
      </div>
    </section>
  );
}
