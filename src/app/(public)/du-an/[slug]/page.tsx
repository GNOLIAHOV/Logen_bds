import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { FloorplanSwitcher, type ProjectFloorplan } from "@/components/public/FloorplanSwitcher";
import { LeadForm } from "@/components/public/LeadForm";
import { ListingCard } from "@/components/public/ListingCard";
import { MortgageCalculator } from "@/components/public/MortgageCalculator";
import { PropertyGallery } from "@/components/public/PropertyGallery";
import { prisma } from "@/lib/db";
import { PROJECT_STATUS_LABELS, safeParseJsonArray } from "@/lib/format";
import { PUBLIC_LISTING_SELECT } from "@/lib/listing-select";

export const dynamic = "force-dynamic";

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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await prisma.project.findUnique({ where: { slug } });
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
  const project = await prisma.project.findUnique({ where: { slug } });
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

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    project.mapQuery || `${project.address}, ${project.district}, ${project.region}`,
  )}`;

  const osmEmbedUrl =
    project.latitude !== null && project.longitude !== null
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${project.longitude - 0.012}%2C${project.latitude - 0.009}%2C${project.longitude + 0.012}%2C${project.latitude + 0.009}&layer=mapnik&marker=${project.latitude}%2C${project.longitude}`
      : null;

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-600)]">
          <Link href="/" className="hover:text-[var(--navy-900)]">Trang chủ</Link>
          <span>/</span>
          <Link href="/du-an" className="hover:text-[var(--navy-900)]">Dự án</Link>
          <span>/</span>
          <span className="font-medium text-[var(--ink-900)]">{project.name}</span>
        </nav>

        {/* Header + Specs */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--gold-500)] px-3 py-1 text-xs font-bold text-[var(--navy-950)]">
                {PROJECT_STATUS_LABELS[project.status] || project.status}
              </span>
              <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--ink-700)]">
                {project.code}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-100)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)]">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                {project.legalStatus}
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
              {project.name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--ink-600)]">
              <MapPin className="h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
              <span>{project.address}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white px-5 py-3.5">
            <p className="text-xs text-[var(--ink-600)]">Mức giá tham chiếu</p>
            <p className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
              {project.priceLabel}
            </p>
          </div>
        </div>

        {/* Gallery */}
        <PropertyGallery images={images} title={project.name} />

        {/* Key spec strip */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-3">
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <div>
              <p className="text-xs text-[var(--ink-600)]">Quy mô</p>
              <p className="text-sm font-semibold text-[var(--ink-900)]">{project.areaScale}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <div>
              <p className="text-xs text-[var(--ink-600)]">Pháp lý</p>
              <p className="text-sm font-semibold text-[var(--ink-900)]">{project.legalStatus}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <div>
              <p className="text-xs text-[var(--ink-600)]">Dự kiến bàn giao</p>
              <p className="text-sm font-semibold text-[var(--ink-900)]">{project.handoverTime}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <div>
              <p className="text-xs text-[var(--ink-600)]">Loại hình</p>
              <p className="text-sm font-semibold text-[var(--ink-900)]">{project.propertyType}</p>
            </div>
          </div>
        </div>

        {/* Sticky Anchor TOC */}
        <div className="sticky top-16 z-20 mt-6 overflow-x-auto border-y border-[var(--border-subtle)] bg-[var(--surface-bg)]/95 py-2.5 backdrop-blur-sm">
          <div className="flex min-w-max items-center gap-2 text-xs font-semibold">
            {[
              { href: "#tong-quan", label: "Tổng quan" },
              { href: "#vi-tri", label: "Vị trí & Kết nối" },
              { href: "#tien-ich", label: "Tiện ích" },
              ...(floorplans.length > 0 ? [{ href: "#mat-bang", label: "Mặt bằng" }] : []),
              ...(timeline.length > 0 ? [{ href: "#tien-do", label: "Tiến độ & Pháp lý" }] : []),
              { href: "#uoc-tinh-vay", label: "Ước tính vay" },
              { href: "#tu-van-du-an", label: "Nhận tư vấn" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full border border-[var(--border-subtle)] bg-white px-3.5 py-1.5 text-[var(--ink-700)] hover:bg-[var(--navy-900)] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-10 min-w-0">
            {/* Overview */}
            <section id="tong-quan" className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
              <h2 className="font-display text-xl font-bold text-[var(--navy-900)]">
                Tổng quan dự án
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-700)] sm:text-base">
                {project.description}
              </p>

              {highlights.length > 0 && (
                <ul className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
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
              )}
            </section>

            {/* Location & Commute */}
            <section id="vi-tri" className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[var(--navy-900)]">
                  Vị trí & thời gian di chuyển
                </h2>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--navy-900)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--navy-900)] hover:text-white"
                >
                  <span>Mở trên Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              {commuteTimes.length > 0 && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {commuteTimes.map((c, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl bg-[var(--surface-bg)] px-4 py-3 text-sm"
                    >
                      <span className="text-[var(--ink-700)]">{c.destination}</span>
                      <span className="inline-flex items-center gap-1 font-bold text-[var(--navy-900)]">
                        <Clock className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                        {c.duration}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {osmEmbedUrl && (
                <div className="mt-5 overflow-hidden rounded-xl border border-[var(--border-subtle)]">
                  <iframe
                    title={`Bản đồ vị trí ${project.name}`}
                    src={osmEmbedUrl}
                    className="h-72 w-full border-0"
                    loading="lazy"
                  />
                </div>
              )}
            </section>

            {/* Amenities */}
            {amenities.length > 0 && (
              <section id="tien-ich" className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
                <h2 className="font-display text-xl font-bold text-[var(--navy-900)]">
                  Tiện ích nội khu nổi bật
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {amenities.map((a, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-4 py-3 text-sm font-medium text-[var(--ink-900)]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
                      <span>{a}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Floorplans */}
            {floorplans.length > 0 && (
              <section id="mat-bang" className="space-y-3">
                <h2 className="font-display text-xl font-bold text-[var(--navy-900)]">
                  Mặt bằng & loại hình căn hộ
                </h2>
                <FloorplanSwitcher floorplans={floorplans} />
              </section>
            )}

            {/* Timeline */}
            {timeline.length > 0 && (
              <section id="tien-do" className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
                <h2 className="font-display text-xl font-bold text-[var(--navy-900)]">
                  Tiến độ xây dựng & pháp lý
                </h2>
                <div className="mt-5 space-y-4">
                  {timeline.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <span className="text-xs font-bold text-[var(--gold-600)]">{item.phase}</span>
                        <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[var(--ink-600)]">{item.detail}</p>
                      </div>
                      <span
                        className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "DONE"
                            ? "bg-[var(--success-100)] text-[var(--success-700)]"
                            : item.status === "IN_PROGRESS"
                              ? "bg-[var(--gold-100)] text-[var(--navy-900)]"
                              : "bg-[var(--surface-muted)] text-[var(--ink-600)]"
                        }`}
                      >
                        {item.status === "DONE"
                          ? "Đã hoàn thành"
                          : item.status === "IN_PROGRESS"
                            ? "Đang triển khai"
                            : "Dự kiến"}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Mortgage Calculator */}
            <div id="uoc-tinh-vay">
              <MortgageCalculator
                defaultPriceMillion={project.priceFromMillion}
                title={`Ước tính tài chính dự án ${project.name}`}
              />
            </div>
          </div>

          {/* Right Sidebar Lead Form */}
          <aside id="tu-van-du-an" className="h-fit lg:sticky lg:top-32">
            <LeadForm
              defaultType="CONSULTATION"
              defaultTopic="Dự án"
              topics={["Dự án", "Đặt lịch xem nhà", "Tư vấn pháp lý"]}
              projectId={project.id}
              sourcePath={`/du-an/${project.slug}`}
              heading={`Nhận hồ sơ & bảng giá ${project.name}`}
              subtitle="Gửi yêu cầu trực tiếp để nhận mặt bằng chi tiết, tiến độ thanh toán và đặt lịch tham quan thực tế."
            />
          </aside>
        </div>

        {/* Linked Active Listings */}
        {linkedListings.length > 0 && (
          <section className="mt-14 border-t border-[var(--border-subtle)] pt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-[var(--navy-900)]">
                Sản phẩm đang mở tại {project.name}
              </h2>
              <Link
                href="/san-pham"
                className="text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
              >
                Xem thêm sản phẩm →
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
