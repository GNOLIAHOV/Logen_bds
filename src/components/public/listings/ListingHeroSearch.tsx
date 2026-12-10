"use client";

import { Search } from "lucide-react";
import type { ListingCategoryGroup } from "@/lib/listing-filter";

interface ListingHeroSearchProps {
  categoryGroup: ListingCategoryGroup;
  transactionType: string;
  region: string;
  priceBucket: string;
  regionOptions: string[];
  onCategoryGroupChange: (next: ListingCategoryGroup) => void;
  onTransactionTypeChange: (next: string) => void;
  onRegionChange: (next: string) => void;
  onPriceBucketChange: (next: string) => void;
}

const CATEGORY_TABS: { id: ListingCategoryGroup; label: string }[] = [
  { id: "", label: "Tất cả" },
  { id: "CAN_HO", label: "Căn hộ" },
  { id: "NHA_DAT", label: "Nhà đất" },
];

const BUY_PRICE_BUCKETS = [
  { value: "", label: "Khoảng giá" },
  { value: "0-3000", label: "Dưới 3 tỷ" },
  { value: "3000-7000", label: "Từ 3 đến 7 tỷ" },
  { value: "7000-15000", label: "Từ 7 đến 15 tỷ" },
  { value: "15000-999999", label: "Trên 15 tỷ" },
];

const RENT_PRICE_BUCKETS = [
  { value: "", label: "Giá thuê / tháng" },
  { value: "0-10", label: "Dưới 10 triệu" },
  { value: "10-20", label: "Từ 10 đến 20 triệu" },
  { value: "20-40", label: "Từ 20 đến 40 triệu" },
  { value: "40-999", label: "Trên 40 triệu" },
];

/**
 * L-cutout static editorial hero and folder-tab quick filter bar for /san-pham.
 */
export function ListingHeroSearch({
  categoryGroup,
  transactionType,
  region,
  priceBucket,
  regionOptions,
  onCategoryGroupChange,
  onTransactionTypeChange,
  onRegionChange,
  onPriceBucketChange,
}: ListingHeroSearchProps) {
  const bucketOptions = transactionType === "RENT" ? RENT_PRICE_BUCKETS : BUY_PRICE_BUCKETS;
  const activeBucketValue = bucketOptions.some((b) => b.value === priceBucket)
    ? priceBucket
    : "";

  return (
    <section className="space-y-4 lg:space-y-0">
      {/* Mobile Heading */}
      <div className="space-y-2 lg:hidden">
        <h1 className="font-display text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--navy-900)]">
          Căn hộ và nhà đất{" "}
          <span className="block text-[var(--gold-600)]">đã kiểm duyệt</span>
        </h1>
        <p className="text-sm text-[var(--ink-600)]">
          Ghi rõ giá, diện tích thực, vị trí và pháp lý từng căn.
        </p>
      </div>

      <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl bg-[var(--navy-950)] shadow-lg lg:min-h-[480px]">
        <img
          src="/images/seed/listing-apt-living.webp"
          alt="Căn hộ và nhà đất đã kiểm duyệt pháp lý"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-85"
        />
        <div
          className="absolute inset-0"
          style={{ background: "var(--hero-full-scrim)" }}
          aria-hidden="true"
        />

        {/* Desktop L-Cutout Title Block */}
        <div className="relative z-10 hidden w-fit max-w-[66%] rounded-br-3xl bg-[var(--surface-bg)] pb-6 pr-10 lg:block">
          <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-[-0.03em] text-[var(--navy-900)] xl:text-5xl">
            Căn hộ và nhà đất{" "}
            <span className="block text-[var(--gold-600)]">đã kiểm duyệt</span>
          </h1>
          <p className="mt-2.5 text-sm text-[var(--ink-600)] sm:text-base">
            Ghi rõ giá, diện tích thực, vị trí và pháp lý từng căn.
          </p>
        </div>

        {/* Bottom Folder-Tab Quick Search Bar */}
        <div className="relative z-10 mt-auto w-full max-w-4xl p-4 sm:p-6">
          <div
            className="inline-flex flex-wrap gap-1.5 rounded-t-2xl bg-[var(--navy-950)]/90 px-3 pt-2.5 pb-2"
            role="tablist"
            aria-label="Chọn nhóm bất động sản"
          >
            {CATEGORY_TABS.map((t) => (
              <button
                key={t.id || "hero-cat-all"}
                type="button"
                role="tab"
                aria-selected={categoryGroup === t.id}
                onClick={() => onCategoryGroupChange(t.id)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  categoryGroup === t.id
                    ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
                    : "bg-white/10 text-white/85 hover:bg-white/20"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid gap-2.5 rounded-b-2xl rounded-tr-2xl bg-[var(--navy-950)]/90 p-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              aria-label="Chọn nhu cầu"
              value={transactionType}
              onChange={(e) => onTransactionTypeChange(e.target.value)}
              className="w-full rounded-xl bg-[var(--surface-card)] px-3 py-2.5 text-sm text-[var(--ink-900)]"
            >
              <option value="">Mọi nhu cầu</option>
              <option value="BUY">Mua bán</option>
              <option value="RENT">Cho thuê</option>
            </select>

            <select
              aria-label="Chọn khu vực"
              value={region}
              onChange={(e) => onRegionChange(e.target.value)}
              className="w-full rounded-xl bg-[var(--surface-card)] px-3 py-2.5 text-sm text-[var(--ink-900)]"
            >
              <option value="">Tất cả khu vực</option>
              {regionOptions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              aria-label="Chọn khoảng giá"
              value={activeBucketValue}
              onChange={(e) => onPriceBucketChange(e.target.value)}
              className="w-full rounded-xl bg-[var(--surface-card)] px-3 py-2.5 text-sm text-[var(--ink-900)]"
            >
              {bucketOptions.map((opt) => (
                <option key={opt.value || "all"} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <a
              href="#danh-sach-san-pham"
              className="inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-xl bg-[var(--gold-500)] px-4 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Tìm sản phẩm</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
