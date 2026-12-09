"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Heart, Loader2, Trash2 } from "lucide-react";
import { useSavedCompare } from "@/components/providers/SavedCompareProvider";
import { ListingCard, type PublicListingCardItem } from "@/components/public/ListingCard";
import {
  formatPriceMillion,
  formatPricePerSqm,
  LISTING_STATUS_LABELS,
  TRANSACTION_LABELS,
} from "@/lib/format";

interface LiveListingItem extends PublicListingCardItem {
  orientation?: string;
}

export function CompareClient() {
  const {
    savedSlugs,
    compareSlugs,
    hydrated,
    removeCompare,
    clearCompare,
    pruneMissingSlugs,
  } = useSavedCompare();

  const [tab, setTab] = useState<"saved" | "compare">("saved");
  const [itemsBySlug, setItemsBySlug] = useState<Record<string, LiveListingItem>>({});
  const [loading, setLoading] = useState(false);
  const pruneRef = useRef(pruneMissingSlugs);

  useEffect(() => {
    pruneRef.current = pruneMissingSlugs;
  }, [pruneMissingSlugs]);

  const allSlugs = Array.from(new Set([...savedSlugs, ...compareSlugs]));
  const slugsKey = allSlugs.join(",");

  useEffect(() => {
    if (!hydrated) return;
    if (!slugsKey) {
      setItemsBySlug({});
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(`/api/listings/batch?slugs=${encodeURIComponent(slugsKey)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed batch fetch");
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const map: Record<string, LiveListingItem> = {};
        const returnedSlugs: string[] = [];
        for (const item of data.items || []) {
          map[item.slug] = item;
          returnedSlugs.push(item.slug);
        }
        setItemsBySlug(map);
        pruneRef.current(returnedSlugs);
      })
      .catch(() => {
        // Keep empty on transient network error
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, slugsKey]);

  const savedItems = savedSlugs.map((s) => itemsBySlug[s]).filter(Boolean);
  const compareItems = compareSlugs.map((s) => itemsBySlug[s]).filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "saved"}
            onClick={() => setTab("saved")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
              tab === "saved"
                ? "bg-[var(--navy-900)] text-white"
                : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-700)]"
            }`}
          >
            <Heart className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            <span>Tin đã lưu ({savedItems.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "compare"}
            onClick={() => setTab("compare")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
              tab === "compare"
                ? "bg-[var(--navy-900)] text-white"
                : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-700)]"
            }`}
          >
            <ArrowLeftRight className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            <span>So sánh ({compareItems.length}/3)</span>
          </button>
        </div>

        {tab === "compare" && compareItems.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--danger-700)] hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xóa danh sách so sánh</span>
          </button>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-2 rounded-xl bg-[var(--surface-card)] p-6 text-sm text-[var(--ink-600)]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Đang đồng bộ thông tin mới nhất từ hệ thống…</span>
        </div>
      )}

      {!loading && tab === "saved" && (
        <>
          {savedItems.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-10 text-center">
              <p className="font-display text-lg font-bold text-[var(--navy-900)]">
                Bạn chưa lưu bất động sản nào
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-600)]">
                Bấm biểu tượng trái tim trên bất kỳ thẻ sản phẩm nào để lưu lại xem sau (không mất khi tải lại trang).
              </p>
              <Link
                href="/san-pham"
                className="mt-4 inline-flex rounded-full bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white"
              >
                Khám phá sản phẩm
              </Link>
            </div>
          ) : (
            <div className="grid-cards-3">
              {savedItems.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          )}
        </>
      )}

      {!loading && tab === "compare" && (
        <>
          {compareItems.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-10 text-center">
              <p className="font-display text-lg font-bold text-[var(--navy-900)]">
                Chưa có căn nào trong bảng so sánh
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-600)]">
                Bấm biểu tượng hai mũi tên trên thẻ sản phẩm để đưa tối đa 3 bất động sản vào đối chiếu cạnh nhau.
              </p>
              <Link
                href="/san-pham"
                className="mt-4 inline-flex rounded-full bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white"
              >
                Chọn sản phẩm để so sánh
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)]">
                    <th className="w-44 p-4 font-display font-bold text-[var(--navy-900)]">
                      Tiêu chí đối chiếu
                    </th>
                    {compareItems.map((item) => (
                      <th key={item.id} className="p-4 align-top">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/san-pham/${item.slug}`}
                            className="font-display text-sm font-bold text-[var(--navy-900)] hover:underline"
                          >
                            {item.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeCompare(item.slug)}
                            aria-label={`Bỏ ${item.title} khỏi so sánh`}
                            className="rounded p-1 text-[var(--ink-400)] hover:text-[var(--danger-700)]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs font-normal text-[var(--ink-600)]">{item.code}</p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Mức giá</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 font-bold text-[var(--navy-900)]">
                        {formatPriceMillion(item.priceMillion, item.transactionType)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Đơn giá / m²</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 text-[var(--ink-700)]">
                        {item.transactionType === "BUY"
                          ? formatPricePerSqm(item.priceMillion, item.areaSqm) || "Chưa rõ"
                          : "Theo tháng"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Nhu cầu & Loại hình</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 text-[var(--ink-700)]">
                        {TRANSACTION_LABELS[item.transactionType]} ({item.propertyType})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Khu vực</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 text-[var(--ink-700)]">
                        {item.district}, {item.region}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Diện tích</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 font-medium text-[var(--ink-900)]">
                        {item.areaSqm} m²
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Phòng ngủ / WC</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 text-[var(--ink-700)]">
                        {item.bedrooms ?? "-"} PN / {item.bathrooms ?? "-"} WC
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Hướng nhà</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 text-[var(--ink-700)]">
                        {item.orientation || "Chưa rõ"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Pháp lý</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 font-medium text-[var(--navy-900)]">
                        {item.legalStatus}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Trạng thái</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 text-[var(--ink-700)]">
                        {LISTING_STATUS_LABELS[item.status] || item.status}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-[var(--ink-700)]">Thao tác</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4">
                        <Link
                          href={`/san-pham/${item.slug}`}
                          className="inline-flex rounded-full bg-[var(--navy-900)] px-4 py-1.5 text-xs font-semibold text-white"
                        >
                          Xem chi tiết
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
