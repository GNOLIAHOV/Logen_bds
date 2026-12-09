import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, Newspaper, ShieldCheck } from "lucide-react";
import { HeroSearchBar } from "@/components/public/HeroSearchBar";
import { ListingCard } from "@/components/public/ListingCard";
import { ProjectCard } from "@/components/public/ProjectCard";
import { prisma } from "@/lib/db";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/format";
import { PUBLIC_LISTING_SELECT } from "@/lib/listing-select";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, featuredListings, featuredProjects, latestArticles, activeListingCount, projectCount] =
    await Promise.all([
      getSiteSettings(),
      prisma.listing.findMany({
        where: { status: "PUBLISHED" },
        select: PUBLIC_LISTING_SELECT,
        orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
        take: 6,
      }),
      prisma.project.findMany({
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
        take: 3,
      }),
      prisma.article.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
        take: 3,
      }),
      prisma.listing.count({ where: { status: "PUBLISHED" } }),
      prisma.project.count(),
    ]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[var(--navy-950)] text-white">
        <div className="absolute inset-0">
          <img
            src="/images/seed/hero-tower.png"
            alt="Kiến trúc dự án bất động sản LOGEN"
            className="h-full w-full object-cover object-center opacity-80"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, rgba(11,27,43,0.92) 0%, rgba(11,27,43,0.72) 50%, rgba(11,27,43,0.22) 100%)",
            }}
          />
        </div>

        <div className="container-logen relative py-14 sm:py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--gold-500)]/40 bg-[var(--navy-900)]/80 px-3.5 py-1 text-xs font-medium text-[var(--gold-400)]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dự án & bất động sản rà soát pháp lý tại {settings.regions.join(", ")}</span>
            </p>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              {settings.heroHeadline}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85 sm:text-lg">
              {settings.heroSubtitle}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/du-an"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
              >
                <span>Khám phá dự án</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/dang-tin"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <span>Chủ nhà gửi tin</span>
              </Link>
            </div>
          </div>

          <div className="mt-10">
            <HeroSearchBar regions={settings.regions} />
          </div>
        </div>
      </section>

      {/* Open Listings */}
      <section className="py-14 sm:py-16">
        <div className="container-logen">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[var(--gold-600)]">Danh mục sản phẩm</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[var(--navy-900)] sm:text-3xl">
                Sản phẩm đang mở ({activeListingCount} tin đã duyệt)
              </h2>
            </div>
            <Link
              href="/san-pham"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
            >
              <span>Xem tất cả sản phẩm</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid-cards-3 mt-8">
            {featuredListings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="border-y border-[var(--border-subtle)] bg-white py-14 sm:py-16">
        <div className="container-logen">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[var(--gold-600)]">Dự án tiêu biểu</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[var(--navy-900)] sm:text-3xl">
                Dự án nổi bật ({projectCount} dự án)
              </h2>
            </div>
            <Link
              href="/du-an"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
            >
              <span>Xem toàn bộ dự án</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid-cards-3 mt-8">
            {featuredProjects.map((proj) => (
              <ProjectCard key={proj.id} project={proj} />
            ))}
          </div>
        </div>
      </section>

      {/* Legal Dossier & Why Logen */}
      <section className="bg-[var(--navy-950)] py-14 text-white sm:py-16">
        <div className="container-logen grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-5">
            <p className="text-xs font-semibold text-[var(--gold-400)]">
              Pháp lý giao dịch minh bạch
            </p>
            <h2 className="font-display text-2xl font-bold leading-snug sm:text-3xl">
              Rà soát hồ sơ trước khi đặt cọc và đồng hành trọn quy trình công chứng
            </h2>
            <p className="text-sm leading-relaxed text-white/80 sm:text-base">
              Mỗi tin đăng từ chủ nhà đều trải qua bước gọi xác minh quyền sở hữu và đối chiếu giấy tờ trước khi hiển thị công khai. Khách mua và thuê luôn nắm rõ mình cần chuẩn bị gì ở từng bước.
            </p>
            <ul className="space-y-2.5 text-sm text-white/90">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>Kiểm tra sổ hồng, HĐMB, tình trạng thế chấp trước khi cọc</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>Bàn hồ sơ giao dịch tương tác theo 4 tình huống thực tế</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>Bảo mật tuyệt đối số điện thoại & giấy tờ riêng tư của chủ nhà</span>
              </li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dich-vu#ban-ho-so"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
              >
                <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                <span>Mở bàn hồ sơ giao dịch</span>
              </Link>
              <Link
                href="/gioi-thieu"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                <span>Tìm hiểu quy trình làm việc</span>
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
              <p className="font-display text-lg font-bold text-[var(--gold-400)]">
                Chủ nhà đăng tin nhanh
              </p>
              <p className="mt-1.5 text-sm text-white/80">
                Không cần tạo tài khoản. Gửi thông tin, ảnh thực tế và giấy tờ (có thể che số) ngay trên web để đội ngũ kiểm duyệt và mở bán.
              </p>
              <Link
                href="/dang-tin"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--gold-400)] hover:underline"
              >
                <span>Điền phiếu đăng tin</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
              <p className="font-display text-lg font-bold text-[var(--gold-400)]">
                Công cụ cho người mua & thuê
              </p>
              <p className="mt-1.5 text-sm text-white/80">
                Lưu danh sách quan tâm, so sánh song song tối đa 3 bất động sản và tính toán trước phương án vay ngân hàng.
              </p>
              <Link
                href="/so-sanh"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--gold-400)] hover:underline"
              >
                <span>Mở trang tin đã lưu & so sánh</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="py-14 sm:py-16">
        <div className="container-logen">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[var(--gold-600)]">Góc nhìn & Hướng dẫn</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[var(--navy-900)] sm:text-3xl">
                Tin tức & kinh nghiệm giao dịch
              </h2>
            </div>
            <Link
              href="/tin-tuc"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
            >
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              <span>Đọc tất cả bài viết</span>
            </Link>
          </div>

          <div className="grid-cards-3 mt-8">
            {latestArticles.map((art) => (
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
                      <Link href={`/tin-tuc/${art.slug}`} className="hover:text-[var(--navy-700)]">
                        {art.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-600)]">{art.excerpt}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
