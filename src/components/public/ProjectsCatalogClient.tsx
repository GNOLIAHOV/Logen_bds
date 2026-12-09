"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, List, RotateCcw, Search } from "lucide-react";
import { ProjectCard, type PublicProjectCardItem } from "@/components/public/ProjectCard";
import { mergeRegionOptions } from "@/lib/constants";

export interface ProjectCatalogRecord extends PublicProjectCardItem {
  priceFromMillion: number | null;
  sortOrder: number;
}

interface ProjectsCatalogClientProps {
  projects: ProjectCatalogRecord[];
  regions: string[];
  initialFilters: {
    q: string;
    status: string;
    region: string;
    propertyType: string;
    priceBucket: string;
    sort: string;
  };
}

const STATUS_TABS = [
  { id: "", label: "Tất cả" },
  { id: "OPENING", label: "Đang mở bán" },
  { id: "UPCOMING", label: "Sắp mở bán" },
  { id: "HANDED_OVER", label: "Đã bàn giao" },
];

export function ProjectsCatalogClient({
  projects,
  regions,
  initialFilters,
}: ProjectsCatalogClientProps) {
  const router = useRouter();
  const [q, setQ] = useState(initialFilters.q);
  const [status, setStatus] = useState(initialFilters.status);
  const [region, setRegion] = useState(initialFilters.region);
  const [propertyType, setPropertyType] = useState(initialFilters.propertyType);
  const [priceBucket, setPriceBucket] = useState(initialFilters.priceBucket);
  const [sort, setSort] = useState(initialFilters.sort || "order");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setQ(initialFilters.q);
    setStatus(initialFilters.status);
    setRegion(initialFilters.region);
    setPropertyType(initialFilters.propertyType);
    setPriceBucket(initialFilters.priceBucket);
    setSort(initialFilters.sort || "order");
  }, [
    initialFilters.q,
    initialFilters.status,
    initialFilters.region,
    initialFilters.propertyType,
    initialFilters.priceBucket,
    initialFilters.sort,
  ]);

  const regionOptions = useMemo(() => {
    return mergeRegionOptions(regions, projects.map((p) => p.region));
  }, [regions, projects]);

  const propertyTypes = useMemo(() => {
    return Array.from(new Set(projects.map((p) => p.propertyType))).sort();
  }, [projects]);

  const syncUrl = (next: {
    q: string;
    status: string;
    region: string;
    propertyType: string;
    priceBucket: string;
    sort: string;
  }) => {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.status) params.set("trang_thai", next.status);
    if (next.region) params.set("khu_vuc", next.region);
    if (next.propertyType) params.set("loai", next.propertyType);
    if (next.priceBucket) params.set("gia", next.priceBucket);
    if (next.sort && next.sort !== "order") params.set("sap_xep", next.sort);
    const qs = params.toString();
    router.replace(qs ? `/du-an?${qs}` : "/du-an", { scroll: false });
  };

  const scheduleSyncUrl = (next: Parameters<typeof syncUrl>[0]) => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      syncUrl(next);
    }, 300);
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (status && p.status !== status) return false;
      if (region && p.region !== region) return false;
      if (propertyType && p.propertyType !== propertyType) return false;

      if (priceBucket) {
        const [minStr, maxStr] = priceBucket.split("-");
        const min = Number(minStr || 0);
        const max = Number(maxStr || 999999);
        const val = p.priceFromMillion;
        if (val === null || val < min || val > max) return false;
      }

      if (query) {
        const haystack =
          `${p.name} ${p.district} ${p.region} ${p.code} ${p.propertyType} ${p.summary}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sort === "price_asc") {
      sorted.sort((a, b) => (a.priceFromMillion ?? 999999) - (b.priceFromMillion ?? 999999));
    } else if (sort === "price_desc") {
      sorted.sort((a, b) => (b.priceFromMillion ?? 0) - (a.priceFromMillion ?? 0));
    } else {
      sorted.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return sorted;
  }, [projects, q, status, region, propertyType, priceBucket, sort]);

  const resetAll = () => {
    const empty = { q: "", status: "", region: "", propertyType: "", priceBucket: "", sort: "order" };
    setQ("");
    setStatus("");
    setRegion("");
    setPropertyType("");
    setPriceBucket("");
    setSort("order");
    syncUrl(empty);
  };

  return (
    <div className="space-y-6">
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lọc trạng thái dự án">
          {STATUS_TABS.map((t) => (
            <button
              key={t.id || "all"}
              type="button"
              role="tab"
              aria-selected={status === t.id}
              onClick={() => {
                setStatus(t.id);
                syncUrl({ q, status: t.id, region, propertyType, priceBucket, sort });
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                status === t.id
                  ? "bg-[var(--navy-900)] text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Sắp xếp dự án"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              syncUrl({ q, status, region, propertyType, priceBucket, sort: e.target.value });
            }}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm leading-5"
          >
            <option value="order">Thứ tự nổi bật</option>
            <option value="price_asc">Giá khởi điểm: Thấp đến cao</option>
            <option value="price_desc">Giá khởi điểm: Cao xuống thấp</option>
          </select>

          <div className="hidden overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] sm:flex">
            <button
              type="button"
              aria-label="Xem dạng lưới"
              onClick={() => setLayout("grid")}
              className={`p-2.5 ${layout === "grid" ? "bg-[var(--navy-900)] text-white" : "text-[var(--ink-600)]"}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Xem dạng danh sách"
              onClick={() => setLayout("list")}
              className={`p-2.5 ${layout === "list" ? "bg-[var(--navy-900)] text-white" : "text-[var(--ink-600)]"}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="h-fit space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[var(--navy-900)]">Bộ lọc dự án</h2>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-600)] hover:text-[var(--navy-900)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đặt lại</span>
            </button>
          </div>

          <div>
            <label htmlFor="proj-q" className="block text-xs font-semibold text-[var(--ink-900)]">
              Từ khóa
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--ink-400)]"
                aria-hidden="true"
              />
              <input
                id="proj-q"
                type="text"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  scheduleSyncUrl({
                    q: e.target.value,
                    status,
                    region,
                    propertyType,
                    priceBucket,
                    sort,
                  });
                }}
                placeholder="Tên dự án, quận/huyện…"
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="proj-region" className="block text-xs font-semibold text-[var(--ink-900)]">
              Khu vực
            </label>
            <select
              id="proj-region"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                syncUrl({ q, status, region: e.target.value, propertyType, priceBucket, sort });
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
            >
              <option value="">Tất cả khu vực</option>
              {regionOptions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="proj-type" className="block text-xs font-semibold text-[var(--ink-900)]">
              Loại hình
            </label>
            <select
              id="proj-type"
              value={propertyType}
              onChange={(e) => {
                setPropertyType(e.target.value);
                syncUrl({ q, status, region, propertyType: e.target.value, priceBucket, sort });
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
            >
              <option value="">Tất cả loại hình</option>
              {propertyTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="proj-price" className="block text-xs font-semibold text-[var(--ink-900)]">
              Giá khởi điểm
            </label>
            <select
              id="proj-price"
              value={priceBucket}
              onChange={(e) => {
                setPriceBucket(e.target.value);
                syncUrl({ q, status, region, propertyType, priceBucket: e.target.value, sort });
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
            >
              <option value="">Tất cả mức giá</option>
              <option value="0-5000">Dưới 5 tỷ</option>
              <option value="5000-10000">Từ 5 đến 10 tỷ</option>
              <option value="10000-999999">Trên 10 tỷ</option>
            </select>
          </div>
        </aside>

        <div>
          <p className="mb-4 text-sm text-[var(--ink-600)]">
            Hiển thị <strong className="text-[var(--navy-900)]">{filtered.length}</strong> dự án phù hợp
          </p>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-10 text-center">
              <p className="font-display text-lg font-bold text-[var(--navy-900)]">
                Chưa có dự án khớp bộ lọc hiện tại
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-600)]">
                Thử bỏ bớt điều kiện hoặc đặt lại bộ lọc để xem toàn bộ danh mục.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-4 rounded-full bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white"
              >
                Xem tất cả dự án
              </button>
            </div>
          ) : (
            <div
              className={
                layout === "list"
                  ? "space-y-4"
                  : "grid grid-cols-1 gap-6 md:grid-cols-2"
              }
            >
              {filtered.map((p) => (
                <ProjectCard key={p.id} project={p} layout={layout} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
