"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Heart, Loader2, Trash2 } from "lucide-react";
import { useSavedCompare } from "@/components/providers/SavedCompareProvider";
import { CompareMatrix, type CompareListingItem } from "@/components/public/compare/CompareMatrix";
import { ListingCard } from "@/components/public/ListingCard";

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
  const [itemsBySlug, setItemsBySlug] = useState<Record<string, CompareListingItem>>({});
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
        const map: Record<string, CompareListingItem> = {};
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
        <div className="flex flex-wrap gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "saved"}
            onClick={() => setTab("saved")}
            className={`inline-flex whitespace-nowrap items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === "saved"
                ? "bg-[var(--navy-900)] text-white"
                : "bg-[var(--surface-card)] text-[var(--ink-700)] shadow-sm hover:bg-[var(--gold-100)]"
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
            className={`inline-flex whitespace-nowrap items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === "compare"
                ? "bg-[var(--navy-900)] text-white"
                : "bg-[var(--surface-card)] text-[var(--ink-700)] shadow-sm hover:bg-[var(--gold-100)]"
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
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--danger-100)] px-3.5 py-2 text-xs font-semibold text-[var(--danger-700)] transition-colors hover:opacity-90"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xóa danh sách so sánh</span>
          </button>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-2 rounded-3xl bg-[var(--surface-card)] p-6 text-sm text-[var(--ink-600)] shadow-sm">
          <Loader2 className="h-4 w-4" aria-hidden="true" />
          <span>Đang đồng bộ thông tin mới nhất từ hệ thống…</span>
        </div>
      )}

      {!loading && tab === "saved" && (
        <>
          {savedItems.length === 0 ? (
            <div className="rounded-3xl bg-[var(--surface-card)] p-8 text-center shadow-md sm:p-10">
              <p className="font-display text-lg font-bold text-[var(--navy-900)]">
                Bạn chưa lưu bất động sản nào
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-600)]">
                Bấm biểu tượng trái tim trên bất kỳ thẻ sản phẩm nào để lưu lại xem sau.
              </p>
              <Link
                href="/san-pham"
                className="mt-5 inline-flex whitespace-nowrap rounded-full bg-[var(--navy-900)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
              >
                Xem sản phẩm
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
            <div className="rounded-3xl bg-[var(--surface-card)] p-8 text-center shadow-md sm:p-10">
              <p className="font-display text-lg font-bold text-[var(--navy-900)]">
                Chưa có căn nào trong bảng so sánh
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-600)]">
                Bấm biểu tượng hai mũi tên trên thẻ sản phẩm để đối chiếu tối đa 3 căn cạnh nhau.
              </p>
              <Link
                href="/san-pham"
                className="mt-5 inline-flex whitespace-nowrap rounded-full bg-[var(--navy-900)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
              >
                Chọn sản phẩm để so sánh
              </Link>
            </div>
          ) : (
            <CompareMatrix items={compareItems} onRemove={removeCompare} />
          )}
        </>
      )}
    </div>
  );
}
