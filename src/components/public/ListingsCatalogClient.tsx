"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import { ListingCard, type PublicListingCardItem } from "@/components/public/ListingCard";
import { ListingFilterSidebar } from "@/components/public/listings/ListingFilterSidebar";
import { ListingHeroSearch } from "@/components/public/listings/ListingHeroSearch";
import { mergeRegionOptions } from "@/lib/constants";
import { convertPriceInputUnit, parsePriceBucketToUnit } from "@/lib/format";
import {
  buildListingPriceBucket,
  getListingsCatalogHeading,
  inferCategoryGroupFromPropertyType,
  matchesListingCategoryGroup,
  normalizeCategoryGroupParam,
  type ListingCategoryGroup,
} from "@/lib/listing-filter";

function normalizeTransactionParam(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower === "buy" || lower === "mua bán" || lower === "mua ban") return "BUY";
  if (lower === "rent" || lower === "cho thuê" || lower === "cho thue") return "RENT";
  return "";
}

export interface ListingCatalogRecord extends PublicListingCardItem {
  publishedAt: string | null;
}

interface ListingsCatalogClientProps {
  listings: ListingCatalogRecord[];
  regions: string[];
  brandName: string;
  initialFilters?: {
    q: string;
    categoryGroup: ListingCategoryGroup;
    transactionType: string;
    region: string;
    district: string;
    propertyType: string;
    priceBucket: string;
    legalStatus: string;
    bedrooms: string;
    sort: string;
  };
}

function readListingFiltersFromParams(
  searchParams: ReturnType<typeof useSearchParams>,
  fallback?: ListingsCatalogClientProps["initialFilters"],
) {
  const hasParams = searchParams.toString().length > 0;
  if (!hasParams && fallback) return fallback;
  const pick = (k: string) => searchParams.get(k) || "";
  const propertyType = pick("loai");
  const categoryGroup =
    normalizeCategoryGroupParam(pick("nhom") || pick("category")) ||
    inferCategoryGroupFromPropertyType(propertyType);
  return {
    q: pick("q"),
    categoryGroup,
    transactionType: normalizeTransactionParam(pick("nhu_cau")),
    region: pick("khu_vuc") || pick("area"),
    district: pick("quan"),
    propertyType,
    priceBucket: pick("gia"),
    legalStatus: pick("phap_ly"),
    bedrooms: pick("pn"),
    sort: pick("sap_xep") || "newest",
  };
}

interface SyncFilterPayload {
  q: string;
  categoryGroup: ListingCategoryGroup;
  transactionType: string;
  region: string;
  district: string;
  propertyType: string;
  legalStatus: string;
  bedrooms: string;
  sort: string;
  minPrice: string;
  maxPrice: string;
  unit: "TY" | "TRIEU";
}

const PAGE_SIZE = 9;

const CATEGORY_BAR_TABS: { id: ListingCategoryGroup; label: string }[] = [
  { id: "", label: "Tất cả" },
  { id: "CAN_HO", label: "Căn hộ" },
  { id: "NHA_DAT", label: "Nhà đất" },
];

/**
 * Interactive public catalog for /san-pham: L-cutout hero search, sticky chip sidebar,
 * category tabs, 3-column static card grid / list view, and URL-synced filters.
 */
export function ListingsCatalogClient({
  listings,
  regions,
  initialFilters,
}: ListingsCatalogClientProps) {
  const searchParams = useSearchParams();
  const resolvedInitial = readListingFiltersFromParams(searchParams, initialFilters);
  const initialUnit: "TY" | "TRIEU" =
    resolvedInitial.transactionType === "RENT" ? "TRIEU" : "TY";
  const initialRange = parsePriceBucketToUnit(resolvedInitial.priceBucket, initialUnit);

  const [q, setQ] = useState(resolvedInitial.q);
  const [categoryGroup, setCategoryGroup] = useState<ListingCategoryGroup>(
    resolvedInitial.categoryGroup,
  );
  const [transactionType, setTransactionType] = useState(resolvedInitial.transactionType);
  const [region, setRegion] = useState(resolvedInitial.region);
  const [district, setDistrict] = useState(resolvedInitial.district);
  const [propertyType, setPropertyType] = useState(resolvedInitial.propertyType);
  const [priceUnit, setPriceUnit] = useState<"TY" | "TRIEU">(initialUnit);
  const [minPriceInput, setMinPriceInput] = useState(initialRange.min);
  const [maxPriceInput, setMaxPriceInput] = useState(initialRange.max);
  const [legalStatus, setLegalStatus] = useState(resolvedInitial.legalStatus);
  const [bedrooms, setBedrooms] = useState(resolvedInitial.bedrooms);
  const [sort, setSort] = useState(resolvedInitial.sort || "newest");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedQsRef = useRef<string>(searchParams.toString());

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const currentQs = searchParams.toString();
    if (currentQs === lastSyncedQsRef.current) return;
    lastSyncedQsRef.current = currentQs;
    const next = readListingFiltersFromParams(searchParams, initialFilters);
    const unit: "TY" | "TRIEU" = next.transactionType === "RENT" ? "TRIEU" : "TY";
    const range = parsePriceBucketToUnit(next.priceBucket, unit);
    setQ(next.q);
    setCategoryGroup(next.categoryGroup);
    setTransactionType(next.transactionType);
    setRegion(next.region);
    setDistrict(next.district);
    setPropertyType(next.propertyType);
    setPriceUnit(unit);
    setMinPriceInput(range.min);
    setMaxPriceInput(range.max);
    setLegalStatus(next.legalStatus);
    setBedrooms(next.bedrooms);
    setSort(next.sort || "newest");
    setVisibleCount(PAGE_SIZE);
  }, [searchParams, initialFilters]);

  const regionOptions = useMemo(() => {
    return mergeRegionOptions(regions, listings.map((l) => l.region));
  }, [regions, listings]);

  const districts = useMemo(() => {
    const scoped = region ? listings.filter((l) => l.region === region) : listings;
    return Array.from(new Set(scoped.map((l) => l.district))).sort();
  }, [listings, region]);

  const propertyTypes = useMemo(() => {
    return Array.from(new Set(listings.map((l) => l.propertyType))).sort();
  }, [listings]);

  const legalStatuses = useMemo(() => {
    return Array.from(new Set(listings.map((l) => l.legalStatus))).sort();
  }, [listings]);

  const buildPayload = (overrides: Partial<SyncFilterPayload> = {}): SyncFilterPayload => ({
    q,
    categoryGroup,
    transactionType,
    region,
    district,
    propertyType,
    legalStatus,
    bedrooms,
    sort,
    minPrice: minPriceInput,
    maxPrice: maxPriceInput,
    unit: priceUnit,
    ...overrides,
  });

  const syncUrl = (next: SyncFilterPayload) => {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.categoryGroup) params.set("nhom", next.categoryGroup);
    if (next.transactionType) params.set("nhu_cau", next.transactionType);
    if (next.region) params.set("khu_vuc", next.region);
    if (next.district) params.set("quan", next.district);
    if (next.propertyType) params.set("loai", next.propertyType);
    if (next.legalStatus) params.set("phap_ly", next.legalStatus);
    if (next.bedrooms) params.set("pn", next.bedrooms);
    const bucket = buildListingPriceBucket(next.minPrice, next.maxPrice, next.unit);
    if (bucket) params.set("gia", bucket);
    if (next.sort && next.sort !== "newest") params.set("sap_xep", next.sort);
    const qs = params.toString();
    lastSyncedQsRef.current = qs;
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", qs ? `/san-pham?${qs}` : "/san-pham");
    }
  };

  const scheduleSyncUrl = (next: SyncFilterPayload) => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      syncUrl(next);
    }, 300);
  };

  const handleCategoryGroupChange = (nextGroup: ListingCategoryGroup) => {
    let nextType = propertyType;
    if (nextGroup && nextType && !matchesListingCategoryGroup(nextType, nextGroup)) {
      nextType = "";
      setPropertyType("");
    }
    setCategoryGroup(nextGroup);
    setVisibleCount(PAGE_SIZE);
    syncUrl(buildPayload({ categoryGroup: nextGroup, propertyType: nextType }));
  };

  const handleTransactionChange = (nextTx: string) => {
    setTransactionType(nextTx);
    setVisibleCount(PAGE_SIZE);
    let nextUnit = priceUnit;
    let nextMin = minPriceInput;
    let nextMax = maxPriceInput;

    if (nextTx === "RENT" && priceUnit !== "TRIEU") {
      nextUnit = "TRIEU";
      nextMin = convertPriceInputUnit(minPriceInput, priceUnit, "TRIEU");
      nextMax = convertPriceInputUnit(maxPriceInput, priceUnit, "TRIEU");
      setPriceUnit("TRIEU");
      setMinPriceInput(nextMin);
      setMaxPriceInput(nextMax);
    } else if (nextTx === "BUY" && priceUnit !== "TY") {
      nextUnit = "TY";
      nextMin = convertPriceInputUnit(minPriceInput, priceUnit, "TY");
      nextMax = convertPriceInputUnit(maxPriceInput, priceUnit, "TY");
      setPriceUnit("TY");
      setMinPriceInput(nextMin);
      setMaxPriceInput(nextMax);
    }

    syncUrl(
      buildPayload({
        transactionType: nextTx,
        minPrice: nextMin,
        maxPrice: nextMax,
        unit: nextUnit,
      }),
    );
  };

  const handleHeroBucketChange = (bucket: string) => {
    const parsed = parsePriceBucketToUnit(bucket, priceUnit);
    setMinPriceInput(parsed.min);
    setMaxPriceInput(parsed.max);
    setVisibleCount(PAGE_SIZE);
    syncUrl(buildPayload({ minPrice: parsed.min, maxPrice: parsed.max }));
  };

  const handleUnitSwitch = (targetUnit: "TY" | "TRIEU") => {
    if (targetUnit === priceUnit) return;
    const nextMin = convertPriceInputUnit(minPriceInput, priceUnit, targetUnit);
    const nextMax = convertPriceInputUnit(maxPriceInput, priceUnit, targetUnit);
    setPriceUnit(targetUnit);
    setMinPriceInput(nextMin);
    setMaxPriceInput(nextMax);
    syncUrl(buildPayload({ minPrice: nextMin, maxPrice: nextMax, unit: targetUnit }));
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const mult = priceUnit === "TY" ? 1000 : 1;
    const minM = minPriceInput.trim() !== "" ? Number(minPriceInput) * mult : null;
    const maxM = maxPriceInput.trim() !== "" ? Number(maxPriceInput) * mult : null;

    const list = listings.filter((item) => {
      if (!matchesListingCategoryGroup(item.propertyType, categoryGroup)) return false;
      if (transactionType && item.transactionType !== transactionType) return false;
      if (region && item.region !== region) return false;
      if (district && item.district !== district) return false;
      if (propertyType && item.propertyType !== propertyType) return false;
      if (legalStatus && item.legalStatus !== legalStatus) return false;

      if (bedrooms) {
        const minPn = Number(bedrooms);
        if (item.bedrooms === null || item.bedrooms < minPn) return false;
      }

      if (minM !== null && Number.isFinite(minM)) {
        if (item.priceMillion === null || item.priceMillion < minM) return false;
      }
      if (maxM !== null && Number.isFinite(maxM)) {
        if (item.priceMillion === null || item.priceMillion > maxM) return false;
      }

      if (query) {
        const haystack =
          `${item.title} ${item.code} ${item.district} ${item.region} ${item.propertyType}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sort === "price_asc") {
      sorted.sort((a, b) => (a.priceMillion ?? 999999) - (b.priceMillion ?? 999999));
    } else if (sort === "price_desc") {
      sorted.sort((a, b) => (b.priceMillion ?? 0) - (a.priceMillion ?? 0));
    } else if (sort === "area_desc") {
      sorted.sort((a, b) => b.areaSqm - a.areaSqm);
    }
    return sorted;
  }, [
    listings,
    q,
    categoryGroup,
    transactionType,
    region,
    district,
    propertyType,
    legalStatus,
    bedrooms,
    priceUnit,
    minPriceInput,
    maxPriceInput,
    sort,
  ]);

  const activeBucket = buildListingPriceBucket(minPriceInput, maxPriceInput, priceUnit);

  const hasActiveFilters = Boolean(
    q.trim() ||
      categoryGroup ||
      transactionType ||
      region ||
      district ||
      propertyType ||
      legalStatus ||
      bedrooms ||
      minPriceInput.trim() ||
      maxPriceInput.trim(),
  );

  const resetAll = () => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    setQ("");
    setCategoryGroup("");
    setTransactionType("");
    setRegion("");
    setDistrict("");
    setPropertyType("");
    setPriceUnit("TY");
    setMinPriceInput("");
    setMaxPriceInput("");
    setLegalStatus("");
    setBedrooms("");
    setSort("newest");
    setVisibleCount(PAGE_SIZE);
    lastSyncedQsRef.current = "";
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/san-pham");
    }
  };

  const visibleItems = filtered.slice(0, visibleCount);
  const remainingCount = filtered.length - visibleItems.length;
  const catalogHeading = getListingsCatalogHeading(
    categoryGroup,
    propertyType,
    transactionType,
  );

  return (
    <div className="space-y-10">
      <ListingHeroSearch
        categoryGroup={categoryGroup}
        transactionType={transactionType}
        region={region}
        priceBucket={activeBucket}
        regionOptions={regionOptions}
        onCategoryGroupChange={handleCategoryGroupChange}
        onTransactionTypeChange={handleTransactionChange}
        onRegionChange={(nextRegion) => {
          setRegion(nextRegion);
          setDistrict("");
          setVisibleCount(PAGE_SIZE);
          syncUrl(buildPayload({ region: nextRegion, district: "" }));
        }}
        onPriceBucketChange={handleHeroBucketChange}
      />

      <section id="danh-sach-san-pham" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
              {catalogHeading}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-600)]">
              <strong className="text-[var(--navy-900)]">{filtered.length}</strong> sản phẩm khớp
            </p>
          </div>
          <p className="text-xs text-[var(--ink-600)]">Tin mới đăng đứng trước</p>
        </div>

        {/* Toolbar */}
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
              {CATEGORY_BAR_TABS.map((tab) => (
                <button
                  key={`bar-${tab.id || "all"}`}
                  type="button"
                  onClick={() => handleCategoryGroupChange(tab.id)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    categoryGroup === tab.id
                      ? "bg-[var(--navy-900)] text-white"
                      : "text-[var(--ink-700)] hover:bg-[var(--surface-bg)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sắp xếp sản phẩm"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                syncUrl(buildPayload({ sort: e.target.value }));
              }}
              className="rounded-xl bg-[var(--surface-card)] px-3.5 py-2 text-sm text-[var(--navy-900)] shadow-sm"
            >
              <option value="newest">Mới đăng</option>
              <option value="price_asc">Giá: Thấp đến cao</option>
              <option value="price_desc">Giá: Cao xuống thấp</option>
              <option value="area_desc">Diện tích lớn nhất</option>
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

        {/* Sticky Sidebar + Grid */}
        <div
          className={`grid gap-6 ${
            showFilters ? "lg:grid-cols-[280px_minmax(0,1fr)]" : "grid-cols-1"
          }`}
        >
          {showFilters && (
            <ListingFilterSidebar
              q={q}
              transactionType={transactionType}
              region={region}
              district={district}
              propertyType={propertyType}
              legalStatus={legalStatus}
              bedrooms={bedrooms}
              priceUnit={priceUnit}
              minPriceInput={minPriceInput}
              maxPriceInput={maxPriceInput}
              regionOptions={regionOptions}
              districts={districts}
              propertyTypes={propertyTypes}
              legalStatuses={legalStatuses}
              hasActiveFilters={hasActiveFilters}
              onQChange={(nextQ) => {
                setQ(nextQ);
                setVisibleCount(PAGE_SIZE);
                scheduleSyncUrl(buildPayload({ q: nextQ }));
              }}
              onTransactionTypeChange={handleTransactionChange}
              onRegionChange={(nextRegion) => {
                setRegion(nextRegion);
                setDistrict("");
                setVisibleCount(PAGE_SIZE);
                syncUrl(buildPayload({ region: nextRegion, district: "" }));
              }}
              onDistrictChange={(nextDistrict) => {
                setDistrict(nextDistrict);
                setVisibleCount(PAGE_SIZE);
                syncUrl(buildPayload({ district: nextDistrict }));
              }}
              onPropertyTypeChange={(nextType) => {
                const nextGroup = nextType
                  ? inferCategoryGroupFromPropertyType(nextType)
                  : categoryGroup;
                setPropertyType(nextType);
                setCategoryGroup(nextGroup);
                setVisibleCount(PAGE_SIZE);
                syncUrl(
                  buildPayload({
                    propertyType: nextType,
                    categoryGroup: nextGroup,
                  }),
                );
              }}
              onLegalStatusChange={(nextLegal) => {
                setLegalStatus(nextLegal);
                setVisibleCount(PAGE_SIZE);
                syncUrl(buildPayload({ legalStatus: nextLegal }));
              }}
              onBedroomsChange={(nextPn) => {
                setBedrooms(nextPn);
                setVisibleCount(PAGE_SIZE);
                syncUrl(buildPayload({ bedrooms: nextPn }));
              }}
              onPriceUnitSwitch={handleUnitSwitch}
              onMinPriceChange={(val) => {
                setMinPriceInput(val);
                setVisibleCount(PAGE_SIZE);
                scheduleSyncUrl(buildPayload({ minPrice: val }));
              }}
              onMaxPriceChange={(val) => {
                setMaxPriceInput(val);
                setVisibleCount(PAGE_SIZE);
                scheduleSyncUrl(buildPayload({ maxPrice: val }));
              }}
              onResetAll={resetAll}
            />
          )}

          <div className="space-y-8">
            {visibleItems.length === 0 ? (
              <div className="rounded-2xl bg-[var(--surface-card)] p-10 text-center shadow-sm">
                <p className="font-display text-lg font-bold text-[var(--navy-900)]">
                  Chưa có sản phẩm phù hợp bộ lọc này
                </p>
                <p className="mt-1.5 text-sm text-[var(--ink-600)]">
                  Bạn có thể mở rộng khoảng giá hoặc bỏ lọc để xem toàn bộ giỏ hàng.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-4 whitespace-nowrap rounded-full bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white"
                >
                  Xem tất cả sản phẩm
                </button>
              </div>
            ) : (
              <>
                <div
                  className={
                    layout === "list"
                      ? "space-y-4"
                      : "grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
                  }
                >
                  {visibleItems.map((item) => (
                    <ListingCard key={item.id} listing={item} layout={layout} />
                  ))}
                </div>

                {remainingCount > 0 && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="whitespace-nowrap rounded-full bg-[var(--navy-900)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
                    >
                      Xem thêm tin ({remainingCount} sản phẩm)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
