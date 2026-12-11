import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { FloorplanSwitcher, type ProjectFloorplan } from "@/components/public/FloorplanSwitcher";
import { LeadForm } from "@/components/public/LeadForm";
import { ListingCard } from "@/components/public/ListingCard";
import { MortgageCalculator } from "@/components/public/MortgageCalculator";
import { ProjectMapBox } from "@/components/public/ProjectMapBox";
import { PropertyGallery } from "@/components/public/PropertyGallery";
import { prisma } from "@/lib/db";
import { PROJECT_STATUS_LABELS, safeParseJsonArray } from "@/lib/format";
import { PUBLIC_LISTING_SELECT } from "@/lib/listing-select";
import { getCachedPublicProjects } from "@/lib/public-cache";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const projects = await getCachedPublicProjects();
    return projects.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

interface CommuteItem {
  destination: string;
  duration: string;
}

interface TimelineItem {
  phase: string;
  title: string;
  status: "DONE" | "IN_PROGRESS" | "UPCOMING";
  detail: string;
}

const getProjectBySlug = cache(async (slug: string) => {
  return prisma.project.findUnique({ where: { slug } });
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Không tìm thấy dự án" };
  return {
    title: project.name,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const linkedListings = await prisma.listing.findMany({
    where: { projectId: project.id, status: "PUBLISHED" },
    select: PUBLIC_LISTING_SELECT,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 6,
  });

  const images = safeParseJsonArray<string>(project.imagesJson);
  const highlights = safeParseJsonArray<string>(project.highlightsJson);
  const amenities = safeParseJsonArray<string>(project.amenitiesJson);
  const commuteTimes = safeParseJsonArray<CommuteItem>(project.commuteTimesJson);
  const floorplans = safeParseJsonArray<ProjectFloorplan>(project.floorplansJson);
  const timeline = safeParseJsonArray<TimelineItem>(project.timelineJson);

  const statusLabel = PROJECT_STATUS_LABELS[project.status] || project.status;
  const secondaryImage = images[1] || images[0] || "/images/seed/listing-apt-living.webp";
  const amenityFeatureImage = images[2] || images[0] || "/images/seed/project-garden-villas.webp";
  const inquiryBackdropImage = images[0] || "/images/seed/project-river-city.webp";

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    project.mapQuery || `${project.address}, ${project.district}, ${project.region}`,
  )}`;

  const osmEmbedUrl =
    project.latitude !== null && project.longitude !== null
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${project.longitude - 0.012}%2C${project.latitude - 0.009}%2C${project.longitude + 0.012}%2C${project.latitude + 0.009}&layer=mapnik&marker=${project.latitude}%2C${project.longitude}`
      : null;

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen space-y-12">
        {/* 1. Breadcrumb, Split Header, Gallery & 4-Metric Spec Dock */}
        <section className="space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-600)]"
          >
            <Link href="/" className="hover:text-[var(--navy-900)]">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/du-an" className="hover:text-[var(--navy-900)]">
              Dự án
            </Link>
            <span>/</span>
            <span>{statusLabel}</span>
            <span>/</span>
            <span className="font-semibold text-[var(--ink-900)]">{project.name}</span>
          </nav>

          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-10">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--navy-900)] px-3 py-1 text-xs font-semibold text-white">
                  {statusLabel}
                </span>
                <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--ink-700)]">
                  {project.propertyType}
                </span>
                <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--ink-600)]">
                  {project.code}
                </span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--navy-900)] sm:text-5xl">
                {project.name}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--ink-600)]">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
                <span>{project.address}</span>
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
              {project.summary}
            </p>
          </div>

          <PropertyGallery images={images} title={project.name} />

          {/* 4-Metric Spec Dock */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl bg-[var(--surface-card)] p-5 shadow-md lg:flex-row lg:items-center">
            <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-[var(--border-subtle)]">
              <div className="lg:pr-4">
                <p className="text-xs text-[var(--ink-600)]">Giá khởi điểm</p>
                <p className="mt-1 font-display text-lg font-bold text-[var(--gold-600)]">
                  {project.priceLabel}
                </p>
              </div>
              <div className="lg:px-4">
                <p className="text-xs text-[var(--ink-600)]">Pháp lý</p>
                <p className="mt-1 text-sm font-semibold text-[var(--navy-900)]">
                  {project.legalStatus}
                </p>
              </div>
              <div className="lg:px-4">
                <p className="text-xs text-[var(--ink-600)]">Bàn giao</p>
                <p className="mt-1 text-sm font-semibold text-[var(--navy-900)]">
                  {project.handoverTime}
                </p>
              </div>
              <div className="lg:pl-4">
                <p className="text-xs text-[var(--ink-600)]">Quy mô</p>
                <p className="mt-1 text-sm font-semibold text-[var(--navy-900)]">
                  {project.areaScale}
                </p>
              </div>
            </div>

            <a
              href="#tu-van-du-an"
              className="inline-flex w-fit shrink-0 whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <span>Nhận tư vấn</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Sticky Anchor Nav */}
        <div className="sticky top-16 z-20 overflow-x-auto border-y border-[var(--border-subtle)] bg-[var(--surface-bg)] py-3">
          <div className="flex min-w-max items-center gap-2 text-xs font-semibold">
            {[
              { href: "#tong-quan", label: "Tổng quan" },
              { href: "#vi-tri", label: "Vị trí & Kết nối" },
              { href: "#tien-ich", label: "Tiện ích" },
              ...(floorplans.length > 0 ? [{ href: "#mat-bang", label: "Mặt bằng" }] : []),
              ...(timeline.length > 0 ? [{ href: "#tien-do", label: "Pháp lý & tiến độ" }] : []),
              { href: "#uoc-tinh-vay", label: "Ước tính vay" },
              { href: "#tu-van-du-an", label: "Nhận tư vấn" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full bg-[var(--surface-card)] px-4 py-2 text-[var(--navy-900)] shadow-sm transition-colors hover:bg-[var(--navy-900)] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        {/* 2. Overview Story & Highlights + Feature Photo */}
        <section id="tong-quan" className="scroll-mt-32 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
              Giới thiệu dự án
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-700)] sm:text-base">
              {project.description}
            </p>

            {highlights.length > 0 && (
              <div className="rounded-2xl bg-[var(--surface-card)] p-5 shadow-sm">
                <p className="font-display text-sm font-bold text-[var(--navy-900)]">
                  Điểm nổi bật
                </p>
                <ul className="mt-3 space-y-2.5">
                  {highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--ink-700)]">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-600)]"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-3xl bg-[var(--surface-muted)] shadow-md lg:col-span-5">
            <img
              src={secondaryImage}
              alt={`${project.name} - không gian dự án`}
              decoding="async"
              className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]"
            />
          </div>
        </section>

        {/* 3. Dark Navy Location & Commute Band */}
        <section
          id="vi-tri"
          className="scroll-mt-32 rounded-3xl bg-[var(--navy-950)] p-6 text-white shadow-lg sm:p-10"
        >
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
            <div>
              <div className="overflow-hidden rounded-2xl bg-[var(--navy-900)]">
                <img
                  src={images[0] || "/images/seed/project-river-city.webp"}
                  alt={`Vị trí ${project.name}`}
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <ProjectMapBox
                projectName={project.name}
                address={project.address}
                googleMapsUrl={googleMapsUrl}
                osmEmbedUrl={osmEmbedUrl}
              />
            </div>

            <div className="space-y-6">
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold text-[var(--gold-400)]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>Vị trí và kết nối</span>
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl">
                  Thời gian di chuyển thực tế
                </h2>
                <p className="mt-2 text-sm text-white/75">{project.address}</p>
              </div>

              {commuteTimes.length > 0 && (
                <div className="divide-y divide-white/10 border-y border-white/10">
                  {commuteTimes.map((c, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                      <span className="flex items-center gap-2.5 text-white/85">
                        <span className="h-2 w-2 rounded-full bg-[var(--gold-400)]" aria-hidden="true" />
                        <span>{c.destination}</span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 font-display font-bold text-[var(--gold-400)]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{c.duration}</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-800)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-700)]"
              >
                <span>Xem trên Google Maps</span>
                <ExternalLink className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* 4. Amenities Bento Grid */}
        {amenities.length > 0 && (
          <section id="tien-ich" className="scroll-mt-32 space-y-6">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
              Tiện ích nội khu và ngoại khu
            </h2>

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] shadow-md lg:col-span-5">
                <img
                  src={amenityFeatureImage}
                  alt={`Tiện ích cư dân ${project.name}`}
                  decoding="async"
                  className="aspect-[4/3] h-full w-full object-cover opacity-85 lg:aspect-auto"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: "var(--card-news-scrim)" }}
                  aria-hidden="true"
                />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-xs font-semibold text-[var(--gold-400)]">Tiện ích cư dân</p>
                  <p className="mt-1 font-display text-lg font-bold">{project.name}</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                {amenities.map((a, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 rounded-2xl p-5 shadow-sm ${
                      idx === 0
                        ? "bg-[var(--navy-950)] text-white"
                        : "bg-[var(--surface-card)] text-[var(--navy-900)]"
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        idx === 0 ? "text-[var(--gold-400)]" : "text-[var(--gold-600)]"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-display text-sm font-semibold leading-snug sm:text-base">
                      {a}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. Floorplans */}
        {floorplans.length > 0 && (
          <section id="mat-bang" className="scroll-mt-32 space-y-4">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
              Mặt bằng điển hình
            </h2>
            <FloorplanSwitcher floorplans={floorplans} />
          </section>
        )}

        {/* 6. Legal Status & Timeline Split */}
        {timeline.length > 0 && (
          <section id="tien-do" className="scroll-mt-32 grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 rounded-3xl bg-[var(--surface-card)] p-6 shadow-md lg:sticky lg:top-32 lg:col-span-4">
              <p className="flex items-center gap-2 text-xs font-semibold text-[var(--gold-600)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Tình trạng pháp lý</span>
              </p>
              <h2 className="font-display text-xl font-bold text-[var(--navy-900)]">
                {project.legalStatus}
              </h2>
              <p className="flex items-center gap-2 text-sm text-[var(--ink-700)]">
                <Calendar className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
                <span>Bàn giao dự kiến: {project.handoverTime}</span>
              </p>
              <p className="flex items-center gap-2 text-sm text-[var(--ink-700)]">
                <Building2 className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
                <span>{project.areaScale}</span>
              </p>
              <div className="pt-2">
                <Link
                  href="/dich-vu#tu-van-phap-ly"
                  className="inline-flex whitespace-nowrap items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
                >
                  <span>Tư vấn pháp lý dự án</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-8">
              <h3 className="font-display text-xl font-semibold text-[var(--navy-900)]">
                Mốc tiến độ xây dựng & pháp lý
              </h3>
              {timeline.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-2 rounded-2xl bg-[var(--surface-card)] p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-[var(--gold-600)]">{item.phase}</span>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[var(--navy-900)]">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-600)]">{item.detail}</p>
                  </div>
                  <span
                    className={`w-fit shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                      item.status === "DONE"
                        ? "bg-[var(--success-100)] text-[var(--success-700)]"
                        : item.status === "IN_PROGRESS"
                          ? "bg-[var(--gold-100)] text-[var(--navy-900)]"
                          : "bg-[var(--surface-muted)] text-[var(--ink-600)]"
                    }`}
                  >
                    {item.status === "DONE"
                      ? "Hoàn tất"
                      : item.status === "IN_PROGRESS"
                        ? "Đang thực hiện"
                        : "Sắp tới"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 7. Mortgage Calculator */}
        <div id="uoc-tinh-vay" className="scroll-mt-32">
          <MortgageCalculator
            defaultPriceMillion={project.priceFromMillion}
            title={`Ước tính tài chính dự án ${project.name}`}
          />
        </div>

        {/* 8. Split Consultation Inquiry Card */}
        <section id="tu-van-du-an" className="scroll-mt-32 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
          <div className="relative flex min-h-[360px] flex-col justify-end overflow-hidden rounded-3xl bg-[var(--navy-950)] p-6 text-white shadow-lg">
            <img
              src={inquiryBackdropImage}
              alt={`Tài liệu và mặt bằng ${project.name}`}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
            <div
              className="absolute inset-0"
              style={{ background: "var(--card-news-scrim)" }}
              aria-hidden="true"
            />
            <div className="relative z-10 rounded-2xl bg-[var(--navy-950)]/85 p-5">
              <span className="inline-block rounded-full bg-[var(--gold-500)] px-3 py-1 text-xs font-bold text-[var(--navy-950)]">
                {statusLabel}
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-white">{project.name}</h2>
              <p className="mt-1 text-xs text-white/75">{project.address}</p>
              <p className="mt-3 font-display text-lg font-bold text-[var(--gold-400)]">
                {project.priceLabel}
              </p>
            </div>
          </div>

          <LeadForm
            defaultType="CONSULTATION"
            defaultTopic="Dự án"
            topics={["Dự án", "Đặt lịch xem nhà", "Tư vấn pháp lý"]}
            projectId={project.id}
            sourcePath={`/du-an/${project.slug}`}
            heading={`Nhận hồ sơ & bảng giá ${project.name}`}
            subtitle="Gửi yêu cầu trực tiếp để nhận mặt bằng chi tiết, tiến độ thanh toán và đặt lịch xem thực tế."
          />
        </section>

        {/* Linked Active Listings */}
        {linkedListings.length > 0 && (
          <section className="border-t border-[var(--border-subtle)] pt-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)]">
                Sản phẩm đang mở tại {project.name}
              </h2>
              <Link
                href="/san-pham"
                className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
              >
                <span>Xem tất cả</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid-cards-3 mt-6">
              {linkedListings.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
