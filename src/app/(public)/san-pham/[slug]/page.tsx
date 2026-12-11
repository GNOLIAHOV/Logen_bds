import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  ChevronRight,
  ExternalLink,
  MapPin,
} from "lucide-react";
import { LeadForm } from "@/components/public/LeadForm";
import { ListingCard } from "@/components/public/ListingCard";
import { MortgageCalculator } from "@/components/public/MortgageCalculator";
import { PropertyGallery } from "@/components/public/PropertyGallery";
import { ListingDetailActions } from "@/components/public/listings/ListingDetailActions";
import { ListingLegalBand } from "@/components/public/listings/ListingLegalBand";
import { prisma } from "@/lib/db";
import {
  formatPriceMillion,
  formatPricePerSqm,
  LISTING_STATUS_LABELS,
  safeParseJsonArray,
  TRANSACTION_LABELS,
} from "@/lib/format";
import { isPublicDetailVisible, PUBLIC_LISTING_SELECT } from "@/lib/listing-select";
import { getCachedPublicListings } from "@/lib/public-cache";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const listings = await getCachedPublicListings();
    return listings.map((l) => ({ slug: l.slug }));
  } catch {
    return [];
  }
}

const DATE_VI = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const getListingBySlug = cache(async (slug: string) => {
  return prisma.listing.findUnique({
    where: { slug },
    select: {
      ...PUBLIC_LISTING_SELECT,
      project: {
        select: { id: true, slug: true, name: true, handoverTime: true },
      },
    },
  });
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing || !isPublicDetailVisible(listing.status)) {
    return { title: "Không tìm thấy bất động sản" };
  }
  return {
    title: listing.title,
    description: `${TRANSACTION_LABELS[listing.transactionType]} ${listing.propertyType} tại ${listing.district}, ${listing.region}. Pháp lý: ${listing.legalStatus}.`,
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);

  if (!listing || !isPublicDetailVisible(listing.status)) {
    notFound();
  }

  const related = await prisma.listing.findMany({
    where: {
      id: { not: listing.id },
      status: "PUBLISHED",
      transactionType: listing.transactionType,
    },
    select: PUBLIC_LISTING_SELECT,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 3,
  });

  const images = safeParseJsonArray<string>(listing.imagesJson);
  const priceText = formatPriceMillion(listing.priceMillion, listing.transactionType);
  const pricePerSqm =
    listing.transactionType === "BUY"
      ? formatPricePerSqm(listing.priceMillion, listing.areaSqm)
      : null;

  const isClosed = listing.status === "SOLD" || listing.status === "RENTED";
  const transactionLabel =
    TRANSACTION_LABELS[listing.transactionType] || listing.transactionType;
  const roomSummary =
    [
      listing.bedrooms ? `${listing.bedrooms} PN` : null,
      listing.bathrooms ? `${listing.bathrooms} WC` : null,
    ]
      .filter(Boolean)
      .join(" · ") || "Đang cập nhật";

  const publishedDate = listing.publishedAt || listing.createdAt;
  const secondaryPhoto = images[1] || null;
  const inquiryBackdropImage = images[0] || "/images/services/workbench-consult.webp";
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${listing.address}, ${listing.district}, ${listing.region}`,
  )}`;

  const specRows: { label: string; value: string }[] = [
    { label: "Mã tin", value: listing.code },
    { label: "Nhu cầu", value: transactionLabel },
    { label: "Loại hình", value: listing.propertyType },
    { label: "Khu vực", value: `${listing.district}, ${listing.region}` },
    { label: "Địa chỉ", value: listing.address },
    { label: "Diện tích", value: `${listing.areaSqm} m²` },
    {
      label: "Phòng ngủ",
      value: listing.bedrooms ? `${listing.bedrooms} phòng` : "Chưa rõ",
    },
    {
      label: "Phòng tắm",
      value: listing.bathrooms ? `${listing.bathrooms} phòng` : "Chưa rõ",
    },
    { label: "Hướng nhà", value: listing.orientation || "Đang cập nhật" },
    { label: "Pháp lý", value: listing.legalStatus },
    { label: "Ngày đăng", value: DATE_VI.format(publishedDate) },
  ];

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen space-y-12">
        {/* 1. Breadcrumb, Split Header, Gallery & 5-Metric Quick-Spec Dock */}
        <section className="space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-600)]"
          >
            <Link href="/" className="whitespace-nowrap hover:text-[var(--navy-900)]">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/san-pham" className="whitespace-nowrap hover:text-[var(--navy-900)]">
              Sản phẩm
            </Link>
            <span>/</span>
            <span>{listing.propertyType}</span>
            <span>/</span>
            <span className="font-semibold text-[var(--ink-900)]">{listing.code}</span>
          </nav>

          {isClosed && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[var(--warning-100)] p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warning-700)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-sm font-bold text-[var(--warning-700)]">
                    Bất động sản này đã giao dịch ({LISTING_STATUS_LABELS[listing.status]})
                  </p>
                  <p className="text-xs text-[var(--ink-700)]">
                    Thông tin dưới đây được lưu lại để tham khảo mặt bằng giá khu vực.
                  </p>
                </div>
              </div>
              <Link
                href={`/san-pham?nhu_cau=${listing.transactionType}`}
                className="w-fit shrink-0 whitespace-nowrap rounded-full bg-[var(--navy-900)] px-4 py-2 text-xs font-semibold text-white"
              >
                Xem căn tương tự đang mở
              </Link>
            </div>
          )}

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--navy-900)] px-3 py-1 text-xs font-semibold text-white">
                  {transactionLabel}
                </span>
                <span className="rounded-full bg-[var(--surface-card)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)] shadow-sm">
                  {listing.propertyType}
                </span>
                <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--ink-700)]">
                  Mã tin: {listing.code}
                </span>
              </div>

              <h1 className="mt-3 font-display text-2xl font-semibold leading-snug tracking-[-0.025em] text-[var(--navy-900)] sm:text-4xl">
                {listing.title}
              </h1>

              <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--ink-600)]">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
                <span>
                  {listing.address}, {listing.district}, {listing.region}
                </span>
              </p>
            </div>

            <ListingDetailActions slug={listing.slug} title={listing.title} />
          </div>

          <PropertyGallery images={images} title={listing.title} />

          {/* 5-Metric Quick-Spec Dock */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl bg-[var(--surface-card)] p-5 shadow-md lg:flex-row lg:items-center">
            <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:divide-x lg:divide-[var(--border-subtle)]">
              <div className="lg:pr-4">
                <p className="text-xs text-[var(--ink-600)]">Giá</p>
                <p className="mt-1 font-display text-lg font-bold text-[var(--gold-600)]">
                  {priceText}
                </p>
                {pricePerSqm && (
                  <p className="text-[11px] text-[var(--ink-600)]">{pricePerSqm}</p>
                )}
              </div>

              <div className="lg:px-4">
                <p className="text-xs text-[var(--ink-600)]">Diện tích</p>
                <p className="mt-1 text-sm font-semibold text-[var(--navy-900)]">
                  {listing.areaSqm} m²
                </p>
              </div>

              <div className="lg:px-4">
                <p className="text-xs text-[var(--ink-600)]">Phòng</p>
                <p className="mt-1 text-sm font-semibold text-[var(--navy-900)]">
                  {roomSummary}
                </p>
              </div>

              <div className="lg:px-4">
                <p className="text-xs text-[var(--ink-600)]">Hướng</p>
                <p className="mt-1 text-sm font-semibold text-[var(--navy-900)]">
                  {listing.orientation || "Đang cập nhật"}
                </p>
              </div>

              <div className="lg:pl-4">
                <p className="text-xs text-[var(--ink-600)]">Pháp lý</p>
                <p className="mt-1 text-sm font-semibold text-[var(--navy-900)]">
                  {listing.legalStatus}
                </p>
              </div>
            </div>

            <a
              href="#dat-lich-xem"
              className="inline-flex w-fit shrink-0 whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <span>Nhận tư vấn</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* 2. Description & Sticky Specification Table */}
        <section className="grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-start">
          <div className="min-w-0 space-y-8">
            <div className="rounded-3xl bg-[var(--surface-card)] p-6 shadow-sm sm:p-8">
              <p className="text-xs font-semibold text-[var(--gold-600)]">Mô tả sản phẩm</p>
              <h2 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em] text-[var(--navy-900)] sm:text-2xl">
                Hiện trạng & thông tin giao dịch
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--ink-700)] sm:text-base">
                {listing.description ||
                  "Thông tin chi tiết đang được cập nhật bởi bộ phận thẩm định."}
              </p>

              {secondaryPhoto && (
                <div className="mt-6 overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
                  <img
                    src={secondaryPhoto}
                    alt={`${listing.title} - ảnh không gian bên trong`}
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              )}
            </div>

            {listing.transactionType === "BUY" && (
              <MortgageCalculator
                defaultPriceMillion={listing.priceMillion}
                title="Ước tính vay ngân hàng cho bất động sản này"
              />
            )}
          </div>

          <aside className="h-fit space-y-5 rounded-3xl bg-[var(--surface-card)] p-6 shadow-md lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Thông tin chi tiết
            </h2>

            <dl className="divide-y divide-[var(--border-subtle)] text-sm">
              {specRows.map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-[var(--ink-600)]">{row.label}</dt>
                  <dd className="text-right font-semibold text-[var(--navy-900)]">{row.value}</dd>
                </div>
              ))}
            </dl>

            {listing.project && (
              <Link
                href={`/du-an/${listing.project.slug}`}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 transition-colors hover:bg-[var(--gold-100)]"
              >
                <div className="flex items-center gap-3">
                  <Building2
                    className="h-5 w-5 shrink-0 text-[var(--gold-600)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs text-[var(--ink-600)]">Thuộc dự án</p>
                    <p className="font-display text-sm font-bold text-[var(--navy-900)]">
                      {listing.project.name}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[var(--navy-900)]"
                  aria-hidden="true"
                />
              </Link>
            )}
          </aside>
        </section>

        {/* 3. Dark Legal Verification Card */}
        <ListingLegalBand
          transactionType={listing.transactionType}
          legalStatus={listing.legalStatus}
        />

        {/* 4. Split Consultation & Viewing Request */}
        <section
          id="dat-lich-xem"
          className="scroll-mt-24 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch"
        >
          <div className="relative flex min-h-[360px] flex-col justify-end overflow-hidden rounded-3xl bg-[var(--navy-950)] p-6 text-white shadow-lg">
            <img
              src={inquiryBackdropImage}
              alt={listing.title}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
            <div
              className="absolute inset-0"
              style={{ background: "var(--card-news-scrim)" }}
              aria-hidden="true"
            />
            <div className="relative z-10 space-y-2 rounded-2xl bg-[var(--navy-950)]/85 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block rounded-full bg-[var(--gold-500)] px-3 py-1 text-xs font-bold text-[var(--navy-950)]">
                  {transactionLabel}
                </span>
                <span className="text-xs font-semibold text-white/80">
                  Mã tin {listing.code}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                {listing.title}
              </h2>
              <p className="text-xs text-white/75">
                {listing.district}, {listing.region}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="font-display text-lg font-bold text-[var(--gold-400)]">
                  {priceText}
                </p>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex whitespace-nowrap items-center gap-1.5 text-xs font-semibold text-white/90 hover:text-[var(--gold-400)]"
                >
                  <span>Mở trên bản đồ</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <LeadForm
            defaultType="VIEWING"
            defaultTopic="Đặt lịch xem nhà"
            topics={["Đặt lịch xem nhà", "Kiểm tra pháp lý", "Thương lượng giá"]}
            listingId={listing.id}
            projectId={listing.project?.id || null}
            sourcePath={`/san-pham/${listing.slug}`}
            heading={`Tư vấn & hẹn xem mã ${listing.code}`}
            subtitle="Để lại số điện thoại và thời gian mong muốn. Bộ phận phụ trách sẽ gọi lại xác nhận lịch hẹn."
          />
        </section>

        {/* 5. Related Listings */}
        {related.length > 0 && (
          <section className="border-t border-[var(--border-subtle)] pt-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)]">
                Sản phẩm tương tự
              </h2>
              <Link
                href="/san-pham"
                className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
              >
                <span>Xem tất cả</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
