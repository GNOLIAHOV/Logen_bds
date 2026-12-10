"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import type { PublicListingCardItem } from "@/components/public/ListingCard";
import {
  formatPriceMillion,
  formatPricePerSqm,
  LISTING_STATUS_LABELS,
  safeParseJsonArray,
  TRANSACTION_LABELS,
} from "@/lib/format";

export interface CompareListingItem extends PublicListingCardItem {
  orientation?: string;
}

interface CompareMatrixProps {
  items: CompareListingItem[];
  onRemove: (slug: string) => void;
}

function getCoverImage(item: CompareListingItem): string {
  const first = safeParseJsonArray(item.imagesJson)[0];
  return typeof first === "string" && first ? first : "/images/seed/listing-townhouse.webp";
}

function formatRoomSpec(item: CompareListingItem) {
  if (item.propertyType === "Đất nền") return "Không áp dụng";
  if (item.bedrooms === null && item.bathrooms === null) return "Chưa rõ";
  return `${item.bedrooms ?? "Chưa rõ"} PN / ${item.bathrooms ?? "Chưa rõ"} WC`;
}

function formatUnitPrice(item: CompareListingItem) {
  if (item.transactionType !== "BUY") return "Theo tháng";
  return formatPricePerSqm(item.priceMillion, item.areaSqm) || "Chưa rõ";
}

/**
 * Side-by-side comparison table on Desktop and stacked comparison cards on Mobile.
 */
export function CompareMatrix({ items, onRemove }: CompareMatrixProps) {
  return (
    <>
      {/* Desktop Side-by-Side Comparison Table */}
      <div className="hidden overflow-hidden rounded-3xl bg-[var(--surface-card)] shadow-md md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-slate)]/60">
                <th className="w-44 p-5 align-top font-display font-bold text-[var(--navy-900)]">
                  Tiêu chí đối chiếu
                </th>
                {items.map((item) => (
                  <th key={item.id} className="p-5 align-top">
                    <div className="space-y-3">
                      <div className="relative overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
                        <img
                          src={getCoverImage(item)}
                          alt={item.title}
                          decoding="async"
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/san-pham/${item.slug}`}
                            className="font-display text-sm font-bold leading-snug text-[var(--navy-900)] hover:text-[var(--gold-600)]"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-1 text-xs font-normal text-[var(--ink-600)]">{item.code}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.slug)}
                          aria-label={`Bỏ ${item.title} khỏi so sánh`}
                          className="shrink-0 rounded-lg p-1.5 text-[var(--ink-400)] transition-colors hover:bg-[var(--danger-100)] hover:text-[var(--danger-700)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Mức giá</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 font-display text-base font-bold text-[var(--gold-600)]">
                    {formatPriceMillion(item.priceMillion, item.transactionType)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Đơn giá / m²</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--ink-700)]">
                    {formatUnitPrice(item)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Nhu cầu & Loại hình</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--ink-700)]">
                    {TRANSACTION_LABELS[item.transactionType]} ({item.propertyType})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Khu vực</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--ink-700)]">
                    {item.district}, {item.region}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Diện tích</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 font-semibold text-[var(--navy-900)]">
                    {item.areaSqm} m²
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Phòng ngủ / WC</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--ink-700)]">
                    {formatRoomSpec(item)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Hướng nhà</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--ink-700)]">
                    {item.orientation || "Chưa rõ"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Pháp lý</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 font-medium text-[var(--navy-900)]">
                    {item.legalStatus}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Trạng thái</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--ink-700)]">
                    {LISTING_STATUS_LABELS[item.status] || item.status}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--ink-700)]">Thao tác</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/san-pham/${item.slug}`}
                        className="inline-flex whitespace-nowrap rounded-full bg-[var(--navy-900)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
                      >
                        Xem chi tiết
                      </Link>
                      <Link
                        href={`/lien-he?interest=${encodeURIComponent(item.title)}`}
                        className="inline-flex whitespace-nowrap rounded-full bg-[var(--surface-bg)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)]"
                      >
                        Nhận tư vấn
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Stacked Comparison Cards (zero horizontal scrolling or clipping) */}
      <div className="space-y-4 md:hidden">
        {items.map((item) => (
          <article
            key={item.id}
            className="space-y-4 rounded-3xl bg-[var(--surface-card)] p-4 shadow-md"
          >
            <div className="flex items-start gap-3">
              <div className="w-24 shrink-0 overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
                <img
                  src={getCoverImage(item)}
                  alt={item.title}
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/san-pham/${item.slug}`}
                  className="font-display text-sm font-bold leading-snug text-[var(--navy-900)]"
                >
                  {item.title}
                </Link>
                <p className="mt-1 text-xs text-[var(--ink-600)]">{item.code}</p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(item.slug)}
                aria-label={`Bỏ ${item.title} khỏi so sánh`}
                className="shrink-0 rounded-lg p-1.5 text-[var(--ink-400)] hover:bg-[var(--danger-100)] hover:text-[var(--danger-700)]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[var(--surface-bg)] p-3.5 text-xs">
              <div>
                <p className="text-[var(--ink-600)]">Mức giá</p>
                <p className="mt-0.5 font-display text-sm font-bold text-[var(--gold-600)]">
                  {formatPriceMillion(item.priceMillion, item.transactionType)}
                </p>
              </div>
              <div>
                <p className="text-[var(--ink-600)]">Đơn giá / m²</p>
                <p className="mt-0.5 font-semibold text-[var(--navy-900)]">
                  {formatUnitPrice(item)}
                </p>
              </div>
              <div>
                <p className="text-[var(--ink-600)]">Loại hình</p>
                <p className="mt-0.5 font-medium text-[var(--ink-900)]">
                  {TRANSACTION_LABELS[item.transactionType]} ({item.propertyType})
                </p>
              </div>
              <div>
                <p className="text-[var(--ink-600)]">Diện tích</p>
                <p className="mt-0.5 font-semibold text-[var(--navy-900)]">{item.areaSqm} m²</p>
              </div>
              <div>
                <p className="text-[var(--ink-600)]">Khu vực</p>
                <p className="mt-0.5 font-medium text-[var(--ink-900)]">
                  {item.district}, {item.region}
                </p>
              </div>
              <div>
                <p className="text-[var(--ink-600)]">Phòng ngủ / WC</p>
                <p className="mt-0.5 font-medium text-[var(--ink-900)]">{formatRoomSpec(item)}</p>
              </div>
              <div>
                <p className="text-[var(--ink-600)]">Hướng nhà</p>
                <p className="mt-0.5 font-medium text-[var(--ink-900)]">
                  {item.orientation || "Chưa rõ"}
                </p>
              </div>
              <div>
                <p className="text-[var(--ink-600)]">Pháp lý</p>
                <p className="mt-0.5 font-medium text-[var(--navy-900)]">{item.legalStatus}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[var(--ink-600)]">Trạng thái</p>
                <p className="mt-0.5 font-medium text-[var(--ink-900)]">
                  {LISTING_STATUS_LABELS[item.status] || item.status}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href={`/san-pham/${item.slug}`}
                className="inline-flex whitespace-nowrap items-center justify-center rounded-full bg-[var(--navy-900)] px-4 py-2.5 text-xs font-semibold text-white"
              >
                Xem chi tiết
              </Link>
              <Link
                href={`/lien-he?interest=${encodeURIComponent(item.title)}`}
                className="inline-flex whitespace-nowrap items-center justify-center rounded-full bg-[var(--surface-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--navy-900)]"
              >
                Nhận tư vấn
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
