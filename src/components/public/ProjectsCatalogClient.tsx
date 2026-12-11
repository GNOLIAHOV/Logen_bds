"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  CreditCard,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { ProjectCard, type PublicProjectCardItem } from "@/components/public/ProjectCard";
import { mergeRegionOptions } from "@/lib/constants";
import { convertPriceInputUnit, parsePriceBucketToUnit } from "@/lib/format";

export interface ProjectCatalogRecord extends PublicProjectCardItem {
  priceFromMillion: number | null;
  sortOrder: number;
}

interface ProjectsCatalogClientProps {
  projects: ProjectCatalogRecord[];
  regions: string[];
  brandName: string;
  initialFilters?: {
    q: string;
    status: string;
    region: string;
    propertyType: string;
    priceBucket: string;
    sort: string;
  };
}

function readProjectFiltersFromParams(
  searchParams: ReturnType<typeof useSearchParams>,
  fallback?: ProjectsCatalogClientProps["initialFilters"],
) {
  const hasParams = searchParams.toString().length > 0;
  const pick = (k: string) => searchParams.get(k) || "";
  if (!hasParams && fallback) return fallback;
  return {
    q: pick("q"),
    status: pick("trang_thai") || pick("category"),
    region: pick("khu_vuc") || pick("area"),
    propertyType: pick("loai"),
    priceBucket: pick("gia"),
    sort: pick("sap_xep") || "order",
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
  brandName,
  initialFilters,
}: ProjectsCatalogClientProps) {
  const searchParams = useSearchParams();
  const resolvedInitial = readProjectFiltersFromParams(searchParams, initialFilters);
  const [q, setQ] = useState(resolvedInitial.q);
  const [status, setStatus] = useState(resolvedInitial.status);
  const [region, setRegion] = useState(resolvedInitial.region);
  const [propertyType, setPropertyType] = useState(resolvedInitial.propertyType);
  const [priceBucket, setPriceBucket] = useState(resolvedInitial.priceBucket);
  const [priceUnit, setPriceUnit] = useState<"TY" | "TRIEU">("TY");
  const initialRange = parsePriceBucketToUnit(resolvedInitial.priceBucket, "TY");
  const [minPrice, setMinPrice] = useState(initialRange.min);
  const [maxPrice, setMaxPrice] = useState(initialRange.max);
  const [sort, setSort] = useState(resolvedInitial.sort || "order");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(true);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedQsRef = useRef<string>(searchParams.toString());
  const priceUnitRef = useRef(priceUnit);
  priceUnitRef.current = priceUnit;

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const currentQs = searchParams.toString();
    if (currentQs === lastSyncedQsRef.current) return;
    lastSyncedQsRef.current = currentQs;
    const next = readProjectFiltersFromParams(searchParams, initialFilters);
    setQ(next.q);
    setStatus(next.status);
    setRegion(next.region);
    setPropertyType(next.propertyType);
    setPriceBucket(next.priceBucket);
    const parsed = parsePriceBucketToUnit(next.priceBucket, priceUnitRef.current);
    setMinPrice(parsed.min);
    setMaxPrice(parsed.max);
    setSort(next.sort || "order");
  }, [searchParams, initialFilters]);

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
    lastSyncedQsRef.current = qs;
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", qs ? `/du-an?${qs}` : "/du-an");
    }
  };

  const scheduleSyncUrl = (next: Parameters<typeof syncUrl>[0]) => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      syncUrl(next);
    }, 300);
  };

  const handlePriceUnitSwitch = (nextUnit: "TY" | "TRIEU") => {
    if (nextUnit === priceUnit) return;
    setMinPrice((v) => convertPriceInputUnit(v, priceUnit, nextUnit));
    setMaxPrice((v) => convertPriceInputUnit(v, priceUnit, nextUnit));
    setPriceUnit(nextUnit);
  };

  const handlePriceBucketSelect = (nextBucket: string) => {
    setPriceBucket(nextBucket);
    const parsed = parsePriceBucketToUnit(nextBucket, priceUnit);
    setMinPrice(parsed.min);
    setMaxPrice(parsed.max);
    syncUrl({ q, status, region, propertyType, priceBucket: nextBucket, sort });
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const minVal = minPrice.trim() !== "" ? Number(minPrice) : null;
    const maxVal = maxPrice.trim() !== "" ? Number(maxPrice) : null;
    const multiplier = priceUnit === "TY" ? 1000 : 1;
    const minMillion = minVal !== null && Number.isFinite(minVal) ? minVal * multiplier : null;
    const maxMillion = maxVal !== null && Number.isFinite(maxVal) ? maxVal * multiplier : null;

    const list = projects.filter((p) => {
      if (status && p.status !== status) return false;
      if (region && p.region !== region) return false;
      if (propertyType && p.propertyType !== propertyType) return false;

      if (minMillion !== null || maxMillion !== null) {
        if (p.priceFromMillion === null) return false;
        if (minMillion !== null && p.priceFromMillion < minMillion) return false;
        if (maxMillion !== null && p.priceFromMillion > maxMillion) return false;
      } else if (priceBucket) {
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
  }, [projects, q, status, region, propertyType, priceBucket, minPrice, maxPrice, priceUnit, sort]);

  const hasActiveFilters = Boolean(
    q.trim() || status || region || propertyType || priceBucket || minPrice.trim() || maxPrice.trim(),
  );

  const resetAll = () => {
    const empty = { q: "", status: "", region: "", propertyType: "", priceBucket: "", sort: "order" };
    setQ("");
    setStatus("");
    setRegion("");
    setPropertyType("");
    setPriceBucket("");
    setMinPrice("");
    setMaxPrice("");
    setSort("order");
    syncUrl(empty);
  };

  const regionText = regions.join(" và ");

  return (
    <div className="space-y-10">
      {/* 1. L-Cutout Editorial Hero + Folder-Tab Search Dock */}
      <section className="space-y-4 lg:space-y-0">
        {/* Mobile Heading */}
        <h1 className="font-display text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--navy-900)] lg:hidden">
          Dự án {brandName}{" "}
          <span className="block text-[var(--gold-600)]">tại {regionText}</span>
        </h1>

        <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl bg-[var(--navy-950)] shadow-lg lg:min-h-[480px]">
          <img
            src="/images/seed/project-garden-villas.webp"
            alt={`Danh mục dự án bất động sản ${brandName} tại ${regionText}`}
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
          <div className="relative z-10 hidden w-fit max-w-[62%] rounded-br-3xl bg-[var(--surface-bg)] pb-6 pr-10 lg:block">
            <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-[-0.03em] text-[var(--navy-900)] xl:text-5xl">
              Dự án {brandName}{" "}
              <span className="block text-[var(--gold-600)]">tại {regionText}</span>
            </h1>
          </div>

          {/* Bottom Folder-Tab Quick Search Bar */}
          <div className="relative z-10 mt-auto w-full max-w-4xl p-4 sm:p-6">
            <div
              className="inline-flex flex-wrap gap-1.5 rounded-t-2xl bg-[var(--navy-950)]/90 px-3 pt-2.5 pb-2"
              role="tablist"
              aria-label="Lọc nhanh theo trạng thái dự án"
            >
              {STATUS_TABS.map((t) => (
                <button
                  key={t.id || "hero-all"}
                  type="button"
                  role="tab"
                  aria-selected={status === t.id}
                  onClick={() => {
                    setStatus(t.id);
                    syncUrl({ q, status: t.id, region, propertyType, priceBucket, sort });
                  }}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    status === t.id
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
                aria-label="Chọn khu vực dự án"
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  syncUrl({ q, status, region: e.target.value, propertyType, priceBucket, sort });
                }}
                className="w-full rounded-xl border border-white/15 bg-[var(--surface-card)] px-3 py-2.5 text-sm text-[var(--ink-900)]"
              >
                <option value="">Tất cả khu vực</option>
                {regionOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              <select
                aria-label="Chọn loại hình dự án"
                value={propertyType}
                onChange={(e) => {
                  setPropertyType(e.target.value);
                  syncUrl({ q, status, region, propertyType: e.target.value, priceBucket, sort });
                }}
                className="w-full rounded-xl border border-white/15 bg-[var(--surface-card)] px-3 py-2.5 text-sm text-[var(--ink-900)]"
              >
                <option value="">Mọi loại hình</option>
                {propertyTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                aria-label="Chọn mức giá khởi điểm"
                value={priceBucket}
                onChange={(e) => handlePriceBucketSelect(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[var(--surface-card)] px-3 py-2.5 text-sm text-[var(--ink-900)]"
              >
                <option value="">Giá khởi điểm</option>
                <option value="0-5000">Dưới 5 tỷ</option>
                <option value="5000-10000">Từ 5 đến 10 tỷ</option>
                <option value="10000-999999">Trên 10 tỷ</option>
              </select>

              <a
                href="#danh-sach-du-an"
                className="inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-xl bg-[var(--gold-500)] px-4 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Tìm dự án</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Catalog Section Header & Toolbar */}
      <section id="danh-sach-du-an" className="scroll-mt-24 space-y-6">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
            Tất cả dự án
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-600)]">{filtered.length} dự án</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--surface-card)] px-4 py-2 text-sm font-semibold text-[var(--navy-900)] shadow-sm hover:bg-[var(--gold-100)]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
              <span>{showFilters ? "Ẩn bộ lọc" : "Hiện bộ lọc"}</span>
            </button>

            <div className="flex flex-wrap gap-1.5 rounded-full bg-[var(--surface-card)] p-1 shadow-sm">
              {STATUS_TABS.map((t) => (
                <button
                  key={`bar-${t.id || "all"}`}
                  type="button"
                  onClick={() => {
                    setStatus(t.id);
                    syncUrl({ q, status: t.id, region, propertyType, priceBucket, sort });
                  }}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    status === t.id
                      ? "bg-[var(--navy-900)] text-white"
                      : "text-[var(--ink-700)] hover:bg-[var(--surface-bg)]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sắp xếp dự án"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                syncUrl({ q, status, region, propertyType, priceBucket, sort: e.target.value });
              }}
              className="rounded-xl bg-[var(--surface-card)] px-3.5 py-2 text-sm text-[var(--navy-900)] shadow-sm"
            >
              <option value="order">Thứ tự nổi bật</option>
              <option value="price_asc">Giá: Thấp đến cao</option>
              <option value="price_desc">Giá: Cao xuống thấp</option>
            </select>

            <div className="hidden rounded-xl bg-[var(--surface-card)] p-1 shadow-sm sm:flex">
              <button
                type="button"
                aria-label="Xem dạng lưới"
                onClick={() => setLayout("grid")}
                className={`rounded-lg p-2 ${
                  layout === "grid" ? "bg-[var(--navy-900)] text-white" : "text-[var(--ink-600)]"
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Xem dạng danh sách"
                onClick={() => setLayout("list")}
                className={`rounded-lg p-2 ${
                  layout === "list" ? "bg-[var(--navy-900)] text-white" : "text-[var(--ink-600)]"
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 3. Main Split: Sticky Chip Sidebar + Project Cards */}
        <div
          className={`grid gap-6 ${
            showFilters ? "lg:grid-cols-[280px_minmax(0,1fr)]" : "grid-cols-1"
          }`}
        >
          {showFilters && (
            <aside className="h-fit space-y-5 rounded-2xl bg-[var(--surface-card)] p-5 shadow-md lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <p className="font-display text-base font-bold text-[var(--navy-900)]">Lọc dự án</p>
                <button
                  type="button"
                  disabled={!hasActiveFilters}
                  onClick={resetAll}
                  className="inline-flex whitespace-nowrap items-center gap-1 text-xs font-semibold text-[var(--ink-600)] hover:text-[var(--navy-900)] disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bỏ lọc</span>
                </button>
              </div>

              <div>
                <label htmlFor="proj-q" className="block text-xs font-semibold text-[var(--navy-900)]">
                  Từ khoá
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
                    className="h-10 w-full rounded-xl bg-[var(--surface-bg)] pl-9 pr-3 text-sm text-[var(--ink-900)]"
                  />
                </div>
              </div>

              {/* Region Chips */}
              <fieldset className="space-y-2.5">
                <legend className="flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)]">
                  <MapPin className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                  <span>Khu vực</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRegion("");
                      syncUrl({ q, status, region: "", propertyType, priceBucket, sort });
                    }}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      region === ""
                        ? "bg-[var(--navy-900)] text-white"
                        : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
                    }`}
                  >
                    Tất cả khu vực
                  </button>
                  {regionOptions.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRegion(r);
                        syncUrl({ q, status, region: r, propertyType, priceBucket, sort });
                      }}
                      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                        region === r
                          ? "bg-[var(--navy-900)] text-white"
                          : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Property Type Chips */}
              <fieldset className="space-y-2.5">
                <legend className="flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)]">
                  <Building2 className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                  <span>Loại bất động sản</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPropertyType("");
                      syncUrl({ q, status, region, propertyType: "", priceBucket, sort });
                    }}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      propertyType === ""
                        ? "bg-[var(--navy-900)] text-white"
                        : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
                    }`}
                  >
                    Mọi loại
                  </button>
                  {propertyTypes.map((typeItem) => (
                    <button
                      key={typeItem}
                      type="button"
                      onClick={() => {
                        setPropertyType(typeItem);
                        syncUrl({ q, status, region, propertyType: typeItem, priceBucket, sort });
                      }}
                      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                        propertyType === typeItem
                          ? "bg-[var(--navy-900)] text-white"
                          : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
                      }`}
                    >
                      {typeItem}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Price Range with Unit Toggle */}
              <fieldset className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <legend className="flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)]">
                    <CreditCard className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                    <span>Khoảng giá</span>
                  </legend>
                  <div className="flex rounded-full bg-[var(--surface-bg)] p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => handlePriceUnitSwitch("TRIEU")}
                      className={`rounded-full px-2.5 py-0.5 ${
                        priceUnit === "TRIEU"
                          ? "bg-[var(--navy-900)] text-white"
                          : "text-[var(--ink-600)]"
                      }`}
                    >
                      triệu
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePriceUnitSwitch("TY")}
                      className={`rounded-full px-2.5 py-0.5 ${
                        priceUnit === "TY"
                          ? "bg-[var(--navy-900)] text-white"
                          : "text-[var(--ink-600)]"
                      }`}
                    >
                      tỷ
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block rounded-xl bg-[var(--surface-bg)] px-3 py-2 text-[11px] text-[var(--ink-600)]">
                    <span>Từ ({priceUnit === "TY" ? "tỷ" : "triệu"})</span>
                    <input
                      type="number"
                      min="0"
                      step={priceUnit === "TY" ? "0.5" : "100"}
                      value={minPrice}
                      onChange={(e) => {
                        setPriceBucket("");
                        setMinPrice(e.target.value);
                      }}
                      placeholder="0"
                      className="mt-0.5 w-full bg-transparent text-sm font-semibold text-[var(--navy-900)] outline-none"
                    />
                  </label>
                  <label className="block rounded-xl bg-[var(--surface-bg)] px-3 py-2 text-[11px] text-[var(--ink-600)]">
                    <span>Đến ({priceUnit === "TY" ? "tỷ" : "triệu"})</span>
                    <input
                      type="number"
                      min="0"
                      step={priceUnit === "TY" ? "0.5" : "100"}
                      value={maxPrice}
                      onChange={(e) => {
                        setPriceBucket("");
                        setMaxPrice(e.target.value);
                      }}
                      placeholder={priceUnit === "TY" ? "20" : "20000"}
                      className="mt-0.5 w-full bg-transparent text-sm font-semibold text-[var(--navy-900)] outline-none"
                    />
                  </label>
                </div>
              </fieldset>
            </aside>
          )}

          <div>
            {filtered.length === 0 ? (
              <div className="rounded-2xl bg-[var(--surface-card)] p-10 text-center shadow-sm">
                <p className="font-display text-lg font-bold text-[var(--navy-900)]">
                  Chưa có dự án khớp bộ lọc hiện tại
                </p>
                <p className="mt-1.5 text-sm text-[var(--ink-600)]">
                  Thử bỏ bớt điều kiện hoặc đặt lại bộ lọc để xem toàn bộ danh mục.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-4 whitespace-nowrap rounded-full bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white"
                >
                  Xem tất cả dự án
                </button>
              </div>
            ) : (
              <div
                className={
                  layout === "list"
                    ? "space-y-4"
                    : showFilters
                      ? "grid grid-cols-1 gap-6 md:grid-cols-2"
                      : "grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
                }
              >
                {filtered.map((p) => (
                  <ProjectCard key={p.id} project={p} layout={layout} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
