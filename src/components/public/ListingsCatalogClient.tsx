"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, List, RotateCcw, Search } from "lucide-react";
import { ListingCard, type PublicListingCardItem } from "@/components/public/ListingCard";
import { mergeRegionOptions } from "@/lib/constants";
import { convertPriceInputUnit, parsePriceBucketToUnit } from "@/lib/format";

export interface ListingCatalogRecord extends PublicListingCardItem {
  publishedAt: string | null;
}

interface ListingsCatalogClientProps {
  listings: ListingCatalogRecord[];
  regions: string[];
  initialFilters: {
    q: string;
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

export function ListingsCatalogClient({
  listings,
  regions,
  initialFilters,
}: ListingsCatalogClientProps) {
  const router = useRouter();
  const [q, setQ] = useState(initialFilters.q);
  const [transactionType, setTransactionType] = useState(initialFilters.transactionType);
  const [region, setRegion] = useState(initialFilters.region);
  const [district, setDistrict] = useState(initialFilters.district);
  const [propertyType, setPropertyType] = useState(initialFilters.propertyType);
  const initialUnit: "TY" | "TRIEU" =
    initialFilters.transactionType === "RENT" ? "TRIEU" : "TY";
  const initialRange = parsePriceBucketToUnit(initialFilters.priceBucket, initialUnit);

  const [priceUnit, setPriceUnit] = useState<"TY" | "TRIEU">(initialUnit);
  const [minPriceInput, setMinPriceInput] = useState(initialRange.min);
  const [maxPriceInput, setMaxPriceInput] = useState(initialRange.max);
  const [legalStatus, setLegalStatus] = useState(initialFilters.legalStatus);
  const [bedrooms, setBedrooms] = useState(initialFilters.bedrooms);
  const [sort, setSort] = useState(initialFilters.sort || "newest");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const unit: "TY" | "TRIEU" =
      initialFilters.transactionType === "RENT" ? "TRIEU" : "TY";
    const range = parsePriceBucketToUnit(initialFilters.priceBucket, unit);
    setQ(initialFilters.q);
    setTransactionType(initialFilters.transactionType);
    setRegion(initialFilters.region);
    setDistrict(initialFilters.district);
    setPropertyType(initialFilters.propertyType);
    setPriceUnit(unit);
    setMinPriceInput(range.min);
    setMaxPriceInput(range.max);
    setLegalStatus(initialFilters.legalStatus);
    setBedrooms(initialFilters.bedrooms);
    setSort(initialFilters.sort || "newest");
  }, [
    initialFilters.q,
    initialFilters.transactionType,
    initialFilters.region,
    initialFilters.district,
    initialFilters.propertyType,
    initialFilters.priceBucket,
    initialFilters.legalStatus,
    initialFilters.bedrooms,
    initialFilters.sort,
  ]);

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

  const buildPriceBucket = (
    minStr: string,
    maxStr: string,
    unit: "TY" | "TRIEU",
  ): string => {
    if (!minStr.trim() && !maxStr.trim()) return "";
    const mult = unit === "TY" ? 1000 : 1;
    const minM = minStr.trim() ? Math.round(Number(minStr) * mult) : 0;
    const maxM = maxStr.trim() ? Math.round(Number(maxStr) * mult) : 999999;
    return `${minM}-${maxM}`;
  };

  const syncUrl = (next: {
    q: string;
    transactionType: string;
    region: string;
    district: string;
    propertyType: string;
    legalStatus: string;
    bedrooms: string;
    sort: string;
    minPrice?: string;
    maxPrice?: string;
    unit?: "TY" | "TRIEU";
  }) => {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.transactionType) params.set("nhu_cau", next.transactionType);
    if (next.region) params.set("khu_vuc", next.region);
    if (next.district) params.set("quan", next.district);
    if (next.propertyType) params.set("loai", next.propertyType);
    if (next.legalStatus) params.set("phap_ly", next.legalStatus);
    if (next.bedrooms) params.set("pn", next.bedrooms);
    const bucket = buildPriceBucket(
      next.minPrice ?? minPriceInput,
      next.maxPrice ?? maxPriceInput,
      next.unit ?? priceUnit,
    );
    if (bucket) params.set("gia", bucket);
    if (next.sort && next.sort !== "newest") params.set("sap_xep", next.sort);
    const qs = params.toString();
    router.replace(qs ? `/san-pham?${qs}` : "/san-pham", { scroll: false });
  };

  const scheduleSyncUrl = (next: Parameters<typeof syncUrl>[0]) => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      syncUrl(next);
    }, 300);
  };

  const handleUnitSwitch = (targetUnit: "TY" | "TRIEU") => {
    if (targetUnit === priceUnit) return;
    const nextMin = convertPriceInputUnit(minPriceInput, priceUnit, targetUnit);
    const nextMax = convertPriceInputUnit(maxPriceInput, priceUnit, targetUnit);
    setPriceUnit(targetUnit);
    setMinPriceInput(nextMin);
    setMaxPriceInput(nextMax);
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const mult = priceUnit === "TY" ? 1000 : 1;
    const minM = minPriceInput !== "" ? Number(minPriceInput) * mult : null;
    const maxM = maxPriceInput !== "" ? Number(maxPriceInput) * mult : null;

    const list = listings.filter((item) => {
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

  const resetAll = () => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    setQ("");
    setTransactionType("");
    setRegion("");
    setDistrict("");
    setPropertyType("");
    setMinPriceInput("");
    setMaxPriceInput("");
    setLegalStatus("");
    setBedrooms("");
    setSort("newest");
    router.replace("/san-pham", { scroll: false });
  };

  return (
    <div className="space-y-6">
      {/* Top Quick Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "", label: "Tất cả nhu cầu" },
            { id: "BUY", label: "Mua bán" },
            { id: "RENT", label: "Cho thuê" },
          ].map((tab) => (
            <button
              key={tab.id || "all"}
              type="button"
              aria-pressed={transactionType === tab.id}
              onClick={() => {
                setTransactionType(tab.id);
                let nextUnit = priceUnit;
                let nextMin = minPriceInput;
                let nextMax = maxPriceInput;
                if (tab.id === "RENT" && priceUnit !== "TRIEU") {
                  nextUnit = "TRIEU";
                  nextMin = convertPriceInputUnit(minPriceInput, priceUnit, "TRIEU");
                  nextMax = convertPriceInputUnit(maxPriceInput, priceUnit, "TRIEU");
                  setPriceUnit("TRIEU");
                  setMinPriceInput(nextMin);
                  setMaxPriceInput(nextMax);
                }
                if (tab.id === "BUY" && priceUnit !== "TY") {
                  nextUnit = "TY";
                  nextMin = convertPriceInputUnit(minPriceInput, priceUnit, "TY");
                  nextMax = convertPriceInputUnit(maxPriceInput, priceUnit, "TY");
                  setPriceUnit("TY");
                  setMinPriceInput(nextMin);
                  setMaxPriceInput(nextMax);
                }
                syncUrl({
                  q,
                  transactionType: tab.id,
                  region,
                  district,
                  propertyType,
                  legalStatus,
                  bedrooms,
                  sort,
                  minPrice: nextMin,
                  maxPrice: nextMax,
                  unit: nextUnit,
                });
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                transactionType === tab.id
                  ? "bg-[var(--navy-900)] text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Sắp xếp sản phẩm"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              syncUrl({
                q,
                transactionType,
                region,
                district,
                propertyType,
                legalStatus,
                bedrooms,
                sort: e.target.value,
              });
            }}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm leading-5"
          >
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá từ thấp đến cao</option>
            <option value="price_desc">Giá từ cao xuống thấp</option>
            <option value="area_desc">Diện tích lớn nhất</option>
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

      <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
        <aside className="h-fit space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[var(--navy-900)]">Bộ lọc chi tiết</h2>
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
            <label htmlFor="list-q" className="block text-xs font-semibold text-[var(--ink-900)]">
              Từ khóa / Mã tin
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--ink-400)]"
                aria-hidden="true"
              />
              <input
                id="list-q"
                type="text"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  scheduleSyncUrl({
                    q: e.target.value,
                    transactionType,
                    region,
                    district,
                    propertyType,
                    legalStatus,
                    bedrooms,
                    sort,
                  });
                }}
                placeholder="VD: Thảo Điền, LG-MB…"
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="list-region" className="block text-xs font-semibold text-[var(--ink-900)]">
              Khu vực
            </label>
            <select
              id="list-region"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setDistrict("");
                syncUrl({
                  q,
                  transactionType,
                  region: e.target.value,
                  district: "",
                  propertyType,
                  legalStatus,
                  bedrooms,
                  sort,
                });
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
            <label htmlFor="list-district" className="block text-xs font-semibold text-[var(--ink-900)]">
              Quận / Huyện
            </label>
            <select
              id="list-district"
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                syncUrl({
                  q,
                  transactionType,
                  region,
                  district: e.target.value,
                  propertyType,
                  legalStatus,
                  bedrooms,
                  sort,
                });
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
            >
              <option value="">Tất cả quận/huyện</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="list-type" className="block text-xs font-semibold text-[var(--ink-900)]">
              Loại bất động sản
            </label>
            <select
              id="list-type"
              value={propertyType}
              onChange={(e) => {
                setPropertyType(e.target.value);
                syncUrl({
                  q,
                  transactionType,
                  region,
                  district,
                  propertyType: e.target.value,
                  legalStatus,
                  bedrooms,
                  sort,
                });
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

          {/* Price unit toggle */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink-900)]">Khoảng giá</span>
              <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => handleUnitSwitch("TRIEU")}
                  className={`rounded-md px-2 py-0.5 ${
                    priceUnit === "TRIEU" ? "bg-[var(--navy-900)] text-white" : "text-[var(--ink-600)]"
                  }`}
                >
                  Triệu
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitSwitch("TY")}
                  className={`rounded-md px-2 py-0.5 ${
                    priceUnit === "TY" ? "bg-[var(--navy-900)] text-white" : "text-[var(--ink-600)]"
                  }`}
                >
                  Tỷ
                </button>
              </div>
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={minPriceInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setMinPriceInput(val);
                  scheduleSyncUrl({
                    q,
                    transactionType,
                    region,
                    district,
                    propertyType,
                    legalStatus,
                    bedrooms,
                    sort,
                    minPrice: val,
                    maxPrice: maxPriceInput,
                    unit: priceUnit,
                  });
                }}
                placeholder={`Từ (${priceUnit === "TY" ? "tỷ" : "tr"})`}
                className="h-9 rounded-xl border border-[var(--border-subtle)] px-2.5 text-sm"
              />
              <input
                type="number"
                min={0}
                value={maxPriceInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setMaxPriceInput(val);
                  scheduleSyncUrl({
                    q,
                    transactionType,
                    region,
                    district,
                    propertyType,
                    legalStatus,
                    bedrooms,
                    sort,
                    minPrice: minPriceInput,
                    maxPrice: val,
                    unit: priceUnit,
                  });
                }}
                placeholder={`Đến (${priceUnit === "TY" ? "tỷ" : "tr"})`}
                className="h-9 rounded-xl border border-[var(--border-subtle)] px-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="list-legal" className="block text-xs font-semibold text-[var(--ink-900)]">
              Pháp lý
            </label>
            <select
              id="list-legal"
              value={legalStatus}
              onChange={(e) => {
                setLegalStatus(e.target.value);
                syncUrl({
                  q,
                  transactionType,
                  region,
                  district,
                  propertyType,
                  legalStatus: e.target.value,
                  bedrooms,
                  sort,
                });
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
            >
              <option value="">Tất cả tình trạng</option>
              {legalStatuses.map((ls) => (
                <option key={ls} value={ls}>
                  {ls}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="list-pn" className="block text-xs font-semibold text-[var(--ink-900)]">
              Số phòng ngủ tối thiểu
            </label>
            <select
              id="list-pn"
              value={bedrooms}
              onChange={(e) => {
                setBedrooms(e.target.value);
                syncUrl({
                  q,
                  transactionType,
                  region,
                  district,
                  propertyType,
                  legalStatus,
                  bedrooms: e.target.value,
                  sort,
                });
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
            >
              <option value="">Không giới hạn</option>
              <option value="1">Từ 1 PN</option>
              <option value="2">Từ 2 PN</option>
              <option value="3">Từ 3 PN</option>
              <option value="4">Từ 4 PN</option>
            </select>
          </div>
        </aside>

        <div>
          <p className="mb-4 text-sm text-[var(--ink-600)]">
            Tìm thấy <strong className="text-[var(--navy-900)]">{filtered.length}</strong> sản phẩm khớp
          </p>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-10 text-center">
              <p className="font-display text-lg font-bold text-[var(--navy-900)]">
                Chưa có sản phẩm phù hợp bộ lọc này
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-600)]">
                Bạn có thể mở rộng khoảng giá hoặc đặt lại bộ lọc để xem toàn bộ giỏ hàng.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-4 rounded-full bg-[var(--navy-900)] px-5 py-2 text-sm font-semibold text-white"
              >
                Xem tất cả sản phẩm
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
              {filtered.map((item) => (
                <ListingCard key={item.id} listing={item} layout={layout} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
