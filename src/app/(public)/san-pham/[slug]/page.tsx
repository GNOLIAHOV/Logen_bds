import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  Bath,
  BedDouble,
  Building2,
  Compass,
  MapPin,
  Maximize2,
  ShieldCheck,
} from "lucide-react";
import { LeadForm } from "@/components/public/LeadForm";
import { ListingCard } from "@/components/public/ListingCard";
import { MortgageCalculator } from "@/components/public/MortgageCalculator";
import { PropertyGallery } from "@/components/public/PropertyGallery";
import { prisma } from "@/lib/db";
import {
  formatPriceMillion,
  formatPricePerSqm,
  LISTING_STATUS_LABELS,
  safeParseJsonArray,
  TRANSACTION_LABELS,
} from "@/lib/format";
import { isPublicDetailVisible, PUBLIC_LISTING_SELECT } from "@/lib/listing-select";

export const dynamic = "force-dynamic";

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

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-600)]">
          <Link href="/" className="hover:text-[var(--navy-900)]">Trang chủ</Link>
          <span>/</span>
          <Link href="/san-pham" className="hover:text-[var(--navy-900)]">Sản phẩm</Link>
          <span>/</span>
          <span className="font-medium text-[var(--ink-900)]">{listing.code}</span>
        </nav>

        {isClosed && (
          <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-[var(--warning-700)]/30 bg-[var(--warning-100)] p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warning-700)]" aria-hidden="true" />
              <div>
                <p className="font-display text-sm font-bold text-[var(--warning-700)]">
                  Bất động sản này đã giao dịch ({LISTING_STATUS_LABELS[listing.status]})
                </p>
                <p className="text-xs text-[var(--ink-700)]">
                  Thông tin dưới đây được lưu lại để bạn tham khảo mặt bằng giá khu vực. Xem các căn tương tự đang mở bên dưới.
                </p>
              </div>
            </div>
            <Link
              href={`/san-pham?nhu_cau=${listing.transactionType}`}
              className="w-fit shrink-0 rounded-full bg-[var(--navy-900)] px-4 py-2 text-xs font-semibold text-white"
            >
              Xem căn tương tự đang mở
            </Link>
          </div>
        )}

        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--navy-900)] px-3 py-1 text-xs font-semibold text-white">
                {TRANSACTION_LABELS[listing.transactionType] || listing.transactionType}
              </span>
              <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--ink-700)]">
                Mã tin: {listing.code}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-100)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)]">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                {listing.legalStatus}
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl font-extrabold leading-snug text-[var(--navy-900)] sm:text-4xl">
              {listing.title}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--ink-600)]">
              <MapPin className="h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
              <span>
                {listing.address}, {listing.district}, {listing.region}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-3.5 text-left lg:text-right">
            <p className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
              {priceText}
            </p>
            {pricePerSqm && <p className="text-xs text-[var(--ink-600)]">{pricePerSqm}</p>}
          </div>
        </div>

        <PropertyGallery images={images} title={listing.title} />

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.45fr_1fr]">
          <div className="space-y-8 min-w-0">
            {/* Key specs */}
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
              <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
                Thông số chi tiết
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-xl bg-[var(--surface-bg)] p-3.5">
                  <p className="flex items-center gap-1.5 text-xs text-[var(--ink-600)]">
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" /> Diện tích
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[var(--navy-900)]">
                    {listing.areaSqm} m²
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--surface-bg)] p-3.5">
                  <p className="flex items-center gap-1.5 text-xs text-[var(--ink-600)]">
                    <BedDouble className="h-3.5 w-3.5" aria-hidden="true" /> Phòng ngủ
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[var(--navy-900)]">
                    {listing.bedrooms ? `${listing.bedrooms} PN` : "Chưa rõ"}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--surface-bg)] p-3.5">
                  <p className="flex items-center gap-1.5 text-xs text-[var(--ink-600)]">
                    <Bath className="h-3.5 w-3.5" aria-hidden="true" /> Phòng tắm
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[var(--navy-900)]">
                    {listing.bathrooms ? `${listing.bathrooms} WC` : "Chưa rõ"}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--surface-bg)] p-3.5">
                  <p className="flex items-center gap-1.5 text-xs text-[var(--ink-600)]">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" /> Hướng nhà
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[var(--navy-900)]">
                    {listing.orientation || "Đang cập nhật"}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
                <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                  Mô tả hiện trạng & thông tin giao dịch
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--ink-700)] sm:text-base">
                  {listing.description || "Thông tin chi tiết đang được cập nhật bởi bộ phận thẩm định."}
                </p>
              </div>

              {listing.project && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--gold-500)]/30 bg-[var(--gold-100)]/40 p-4">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-[var(--navy-900)]" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-[var(--ink-600)]">Thuộc dự án</p>
                      <p className="font-display text-sm font-bold text-[var(--navy-900)]">
                        {listing.project.name}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/du-an/${listing.project.slug}`}
                    className="rounded-full bg-[var(--navy-900)] px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    Xem hồ sơ dự án
                  </Link>
                </div>
              )}
            </section>

            {listing.transactionType === "BUY" && (
              <MortgageCalculator
                defaultPriceMillion={listing.priceMillion}
                title="Ước tính vay ngân hàng cho bất động sản này"
              />
            )}
          </div>

          {/* Right Sidebar Lead Booking */}
          <aside className="h-fit lg:sticky lg:top-24">
            <LeadForm
              defaultType="VIEWING"
              defaultTopic="Đặt lịch xem nhà"
              topics={["Đặt lịch xem nhà", "Kiểm tra pháp lý", "Thương lượng giá"]}
              listingId={listing.id}
              projectId={listing.project?.id || null}
              sourcePath={`/san-pham/${listing.slug}`}
              heading={`Đặt lịch xem mã ${listing.code}`}
              subtitle="Để lại số điện thoại và khung giờ mong muốn. Bộ phận phụ trách sẽ xác nhận lịch hẹn và cung cấp thêm thông tin hồ sơ."
            />
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-14 border-t border-[var(--border-subtle)] pt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-[var(--navy-900)]">
                Sản phẩm tương tự đang mở
              </h2>
              <Link
                href="/san-pham"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
              >
                <span>Xem toàn bộ</span>
              </Link>
            </div>
            <div className="grid-cards-3 mt-6">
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
