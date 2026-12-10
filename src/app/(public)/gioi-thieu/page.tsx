import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  ChevronRight,
  Eye,
  Home,
  KeyRound,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { AboutProcessSection } from "@/components/public/about/AboutProcessSection";
import { prisma } from "@/lib/db";
import { PROJECT_STATUS_LABELS, safeParseJsonArray } from "@/lib/format";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Giới thiệu",
    description: `Cách ${settings.brandName} kiểm tra pháp lý, sàng lọc sản phẩm và hỗ trợ giao dịch bất động sản.`,
  };
}

const CORE_PRINCIPLES = [
  {
    title: "Pháp lý minh bạch",
    desc: "Tình trạng giấy tờ ghi rõ ngay trên tin và dự án. Bạn không phải gọi hỏi mới biết có sổ hay chưa.",
    proof: "Dòng pháp lý đứng cạnh giá và diện tích trên trang chi tiết.",
    image: "/images/services/hero-signing.webp",
    imageAlt: "Kiểm tra giấy tờ pháp lý trước khi giao dịch",
  },
  {
    title: "Thông tin đúng hiện trạng",
    desc: "Ảnh và thông số đi theo tình trạng thực tế của bất động sản. Mục chưa rõ được ghi nhận đang cập nhật.",
    proof: "Khi đi xem thực tế, căn nhà khớp với thông số đã công bố.",
    image: "/images/seed/listing-townhouse.webp",
    imageAlt: "Nhà phố thực tế khớp với thông số tin đăng",
  },
  {
    title: "Chi phí báo trước",
    desc: "Phần việc thực hiện và các khoản thuế, lệ phí được liệt kê rõ ràng trước khi bạn đặt cọc.",
    proof: "Tổng chi phí giao dịch được chốt minh bạch từ đầu.",
    image: "/images/services/notary-desk.webp",
    imageAlt: "Đối chiếu chi phí và hồ sơ tại bàn làm việc",
  },
  {
    title: "Theo hồ sơ đến khi sang tên",
    desc: "Công việc không dừng ở lúc ký cọc mà theo suốt quy trình công chứng, nộp thuế đến khi nhận sổ mới.",
    proof: "Cập nhật từng mốc biên nhận đến khi bàn giao chìa khoá.",
    image: "/images/services/couple-process.webp",
    imageAlt: "Trao đổi và theo sát tiến độ sang tên hồ sơ",
  },
];

export default async function AboutPage() {
  const [settings, featuredProjects] = await Promise.all([
    getSiteSettings(),
    prisma.project.findMany({
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: 3,
    }),
  ]);

  const regionLine = settings.regions.join(" và ");
  const regionDot = settings.regions.join(" · ");

  return (
    <div>
      {/* 1. Opening Hero & 2:1 Asymmetric Bento */}
      <section className="py-10 sm:py-14">
        <div className="container-logen">
          <h1 className="max-w-3xl font-display text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-[var(--navy-900)] sm:text-5xl">
            Công ty bất động sản{" "}
            <span className="block text-[var(--gold-600)]">tại {regionLine}</span>
          </h1>

          <div className="mt-8 grid gap-4 lg:h-[540px] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:grid-rows-[minmax(0,3fr)_minmax(0,2fr)]">
            {/* Left Large Lifestyle Photo + Top Location Badge + Bottom Folder-Tab Action Box */}
            <div className="relative overflow-hidden rounded-3xl bg-[var(--navy-900)] shadow-md lg:row-span-2">
              <img
                src="/images/seed/listing-apt-living.webp"
                alt={`Không gian bất động sản do ${settings.brandName} tư vấn`}
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto"
              />

              <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-900)] shadow-sm">
                <MapPin className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                <span>{regionDot}</span>
              </span>

              <div className="p-4 sm:absolute sm:bottom-4 sm:left-4 sm:w-[360px] sm:p-0">
                <div className="inline-block rounded-t-2xl bg-[var(--navy-950)]/95 px-4 py-2 text-xs font-semibold text-[var(--gold-400)]">
                  {settings.brandName} làm gì
                </div>
                <div className="space-y-1 rounded-b-2xl rounded-tr-2xl bg-[var(--navy-950)]/95 p-3 text-white">
                  <Link
                    href="/du-an"
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/10"
                  >
                    <span className="flex items-start gap-2.5">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-semibold text-white">Giới thiệu dự án</span>
                        <span className="block text-xs text-white/75">Vị trí, tiến độ và pháp lý từng dự án</span>
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                  </Link>

                  <Link
                    href="/san-pham"
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/10"
                  >
                    <span className="flex items-start gap-2.5">
                      <Home className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-semibold text-white">Mua bán và cho thuê</span>
                        <span className="block text-xs text-white/75">Tin được kiểm duyệt trước khi hiển thị</span>
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                  </Link>

                  <Link
                    href="/dich-vu"
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/10"
                  >
                    <span className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-semibold text-white">Pháp lý giao dịch</span>
                        <span className="block text-xs text-white/75">Công chứng, sang tên và thủ tục giấy tờ</span>
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Top Photo */}
            <div className="overflow-hidden rounded-3xl bg-[var(--surface-muted)] shadow-sm">
              <img
                src="/images/seed/project-river-city.webp"
                alt="Toàn cảnh dự án căn hộ ven sông"
                decoding="async"
                className="aspect-[16/10] h-full w-full object-cover lg:aspect-auto"
              />
            </div>

            {/* Right Bottom Photo */}
            <div className="overflow-hidden rounded-3xl bg-[var(--surface-muted)] shadow-sm">
              <img
                src="/images/services/workbench-consult.webp"
                alt="Tư vấn và kiểm tra giấy tờ giao dịch"
                decoding="async"
                className="aspect-[16/10] h-full w-full object-cover lg:aspect-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4-Step Interactive Transaction Workflow */}
      <AboutProcessSection brandName={settings.brandName} />

      {/* 3. Dark Skyline Vision & Mission Band */}
      <section className="py-14 sm:py-20">
        <div className="container-logen">
          <div className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
            <img
              src="/images/seed/news-architecture.webp"
              alt="Đường chân trời đô thị TP.HCM"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div
              className="absolute inset-0"
              style={{ background: "var(--hero-full-scrim)" }}
              aria-hidden="true"
            />

            <div className="relative z-10">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                Tầm nhìn và sứ mệnh
              </h2>

              <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:items-start">
                <div className="rounded-2xl bg-[var(--navy-900)]/90 p-6 sm:p-8 lg:mt-10">
                  <p className="flex items-center gap-2 text-xs font-semibold text-[var(--gold-400)]">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>Tầm nhìn</span>
                  </p>
                  <p className="mt-3 font-display text-lg font-semibold leading-snug text-white sm:text-xl">
                    Người mua và người thuê tại {regionLine} đọc được tình trạng pháp lý trước khi quyết định.
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                    Mỗi tin và dự án đều ghi rõ giấy tờ hiện có; phần nào còn chờ sẽ nêu rõ đang chờ.
                  </p>
                </div>

                <div className="rounded-2xl bg-[var(--navy-900)]/90 p-6 sm:p-8">
                  <p className="flex items-center gap-2 text-xs font-semibold text-[var(--gold-400)]">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>Sứ mệnh</span>
                  </p>
                  <p className="mt-3 font-display text-lg font-semibold leading-snug text-white sm:text-xl">
                    Đặt vị trí, giá, diện tích và hồ sơ vào cùng một chỗ trước mỗi chữ ký.
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                    {settings.brandName} theo giao dịch từ lúc xem nhà đến khi công chứng, sang tên và bàn giao.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 4 Staggered Portrait Core Principles */}
      <section className="py-12 sm:py-16">
        <div className="container-logen">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
            Bốn nguyên tắc làm việc của {settings.brandName}
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_PRINCIPLES.map((item, index) => (
              <div
                key={item.title}
                className={index % 2 === 1 ? "lg:mt-12" : undefined}
              >
                <div className="overflow-hidden rounded-2xl bg-[var(--surface-muted)] shadow-md">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]"
                  />
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-[var(--navy-900)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-600)]">
                  {item.desc}
                </p>

                <div className="mt-4 rounded-2xl bg-[var(--surface-card)] p-4">
                  <p className="text-xs font-bold text-[var(--gold-600)]">Bạn sẽ thấy</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-700)]">
                    {item.proof}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 12-Col Asymmetric Featured Projects Mosaic */}
      {featuredProjects.length > 0 && (
        <section className="border-t border-[var(--border-subtle)] bg-[var(--surface-card)] py-14 sm:py-20">
          <div className="container-logen grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="space-y-4 lg:col-span-4">
              <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
                Dự án {settings.brandName} đang giới thiệu
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-600)]">
                Mỗi dự án có vị trí, tình trạng pháp lý và tiến độ rõ ràng để bạn đối chiếu trước khi hẹn xem.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/du-an"
                  className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
                >
                  <span>Xem dự án</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/lien-he"
                  className="inline-flex whitespace-nowrap items-center border-b border-[var(--navy-900)] pb-0.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
                >
                  Nhận tư vấn
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:h-[500px] lg:grid-rows-2">
              {featuredProjects.map((project, index) => {
                const imgs = safeParseJsonArray<string>(project.imagesJson);
                const cover = imgs[0] || "/images/seed/project-river-city.webp";
                const isLead = index === 0;
                return (
                  <Link
                    key={project.id}
                    href={`/du-an/${project.slug}`}
                    className={`relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[var(--navy-950)] p-5 text-white shadow-md ${
                      isLead
                        ? "aspect-[4/3] sm:row-span-2 sm:aspect-auto"
                        : "aspect-[16/10] lg:aspect-auto"
                    }`}
                  >
                    <img
                      src={cover}
                      alt={project.name}
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{ background: "var(--card-news-scrim)" }}
                      aria-hidden="true"
                    />

                    <div className="relative z-10">
                      <span className="inline-block rounded-full bg-[var(--surface-card)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)]">
                        {PROJECT_STATUS_LABELS[project.status] || project.status}
                      </span>
                    </div>

                    <div className="relative z-10">
                      <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                        {project.name}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-white/80">
                        <MapPin className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
                        <span>
                          {project.district}, {project.region}
                        </span>
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
