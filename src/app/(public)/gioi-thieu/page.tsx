import type { Metadata } from "next";
import Link from "next/link";
import { Building2, ChevronRight, FileCheck2, Handshake, ShieldCheck } from "lucide-react";
import { ProjectCard } from "@/components/public/ProjectCard";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Giới thiệu",
    description: `Cách ${settings.brandName} kiểm tra pháp lý, sàng lọc sản phẩm và hỗ trợ giao dịch bất động sản.`,
  };
}

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Nắm rõ nhu cầu và ngân sách",
    desc: "Xác định mục đích mua ở, đầu tư hay thuê và khu vực di chuyển thuận tiện.",
  },
  {
    step: "02",
    title: "Kiểm tra pháp lý trước khi xem nhà",
    desc: "Đối chiếu sổ hồng, hợp đồng mua bán và thế chấp để loại sản phẩm mập mờ.",
  },
  {
    step: "03",
    title: "Xem thực tế và so sánh minh bạch",
    desc: "Khảo sát trực tiếp, đối chiếu đơn giá trên m², phí vận hành và tiện ích.",
  },
  {
    step: "04",
    title: "Đặt cọc, công chứng và sang tên",
    desc: "Hỗ trợ từ hợp đồng cọc, dự thảo công chứng đến khi nhận sổ mới.",
  },
];

export default async function AboutPage() {
  const [settings, featuredProjects] = await Promise.all([
    getSiteSettings(),
    prisma.project.findMany({
      where: { featured: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
  ]);

  return (
    <div>
      {/* Light Editorial Bento Hero */}
      <section className="py-10 sm:py-14">
        <div className="container-logen space-y-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl font-extrabold leading-tight text-[var(--navy-900)] sm:text-4xl lg:text-[2.6rem]">
                Môi giới bất động sản{" "}
                <span className="text-[var(--gold-600)]">
                  tại {settings.regions.join(" và ")}
                </span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
                {settings.brandName} đặt kiểm tra pháp lý lên trước mọi giao dịch đặt cọc.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/san-pham"
                className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
              >
                <span>Xem sản phẩm đang mở</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/lien-he"
                className="inline-flex whitespace-nowrap items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-2.5 text-sm font-semibold text-[var(--navy-900)] hover:bg-[var(--gold-100)]"
              >
                <span>Trao đổi với tư vấn viên</span>
              </Link>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
            <div className="relative overflow-hidden rounded-3xl bg-[var(--navy-900)]">
              <img
                src="/images/seed/project-river-city.webp"
                alt={`Không gian dự án bất động sản do ${settings.brandName} tư vấn`}
                className="aspect-[16/10] h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy-950)]/85 via-transparent to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-3 bottom-3 grid gap-2 sm:inset-x-4 sm:bottom-4 sm:grid-cols-3">
                <Link
                  href="/du-an"
                  className="flex items-center justify-between gap-2 rounded-xl bg-[var(--navy-950)]/80 px-3.5 py-2.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[var(--navy-950)]"
                >
                  <span>Giới thiệu dự án</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
                </Link>
                <Link
                  href="/san-pham"
                  className="flex items-center justify-between gap-2 rounded-xl bg-[var(--navy-950)]/80 px-3.5 py-2.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[var(--navy-950)]"
                >
                  <span>Mua bán & cho thuê</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
                </Link>
                <Link
                  href="/dich-vu"
                  className="flex items-center justify-between gap-2 rounded-xl bg-[var(--navy-950)]/80 px-3.5 py-2.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[var(--navy-950)]"
                >
                  <span>Hồ sơ & công chứng</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
              <div className="overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
                <img
                  src="/images/services/workbench-consult.webp"
                  alt="Tư vấn và kiểm tra giấy tờ giao dịch"
                  className="aspect-[16/9] h-full w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
                <img
                  src="/images/seed/listing-townhouse.webp"
                  alt="Sản phẩm nhà phố và căn hộ thực tế"
                  className="aspect-[16/9] h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Services */}
      <section className="py-10 sm:py-14">
        <div className="container-logen">
          <h2 className="font-display text-2xl font-bold text-[var(--navy-900)] sm:text-3xl">
            Ba mảng hoạt động chính
          </h2>

          <div className="grid-cards-3 mt-6">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
              <Building2 className="h-7 w-7 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
                Dự án chọn lọc
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
                Đầy đủ pháp lý, mặt bằng căn, tiến độ xây dựng và dự toán vay.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
              <Handshake className="h-7 w-7 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
                Mua bán & cho thuê
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
                Chủ nhà gửi tin, đội ngũ đối chiếu sổ gốc trước khi đăng và giữ kín số chính chủ.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
              <FileCheck2 className="h-7 w-7 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
                Pháp lý & công chứng
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
                Rà soát hợp đồng cọc, hẹn công chứng, khai thuế và đăng bộ sang tên.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean 4-step workflow */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--surface-card)] py-12 sm:py-16">
        <div className="container-logen">
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold leading-snug text-[var(--navy-900)] sm:text-3xl">
                Quy trình một giao dịch tại {settings.brandName}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-600)]">
                Từng bước giải thích rõ ràng để bạn chủ động kiểm soát thời gian và rủi ro.
              </p>
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
                <img
                  src="/images/seed/listing-apt-living.webp"
                  alt="Không gian căn hộ thực tế"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-4">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-5"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--navy-900)] font-display text-sm font-bold text-[var(--gold-400)]">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-600)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured projects */}
      <section className="py-12 sm:py-16">
        <div className="container-logen">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-[var(--gold-600)]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[var(--navy-900)]">
                Dự án đang giới thiệu
              </h2>
            </div>
            <Link
              href="/du-an"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
            >
              <span>Xem tất cả</span>
            </Link>
          </div>
          <div className="grid-cards-3 mt-8">
            {featuredProjects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
