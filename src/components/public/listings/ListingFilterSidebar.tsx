"use client";

import {
  BedDouble,
  Building2,
  CreditCard,
  Handshake,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";

interface ListingFilterSidebarProps {
  q: string;
  transactionType: string;
  region: string;
  district: string;
  propertyType: string;
  legalStatus: string;
  bedrooms: string;
  priceUnit: "TY" | "TRIEU";
  minPriceInput: string;
  maxPriceInput: string;
  regionOptions: string[];
  districts: string[];
  propertyTypes: string[];
  legalStatuses: string[];
  hasActiveFilters: boolean;
  onQChange: (next: string) => void;
  onTransactionTypeChange: (next: string) => void;
  onRegionChange: (next: string) => void;
  onDistrictChange: (next: string) => void;
  onPropertyTypeChange: (next: string) => void;
  onLegalStatusChange: (next: string) => void;
  onBedroomsChange: (next: string) => void;
  onPriceUnitSwitch: (next: "TY" | "TRIEU") => void;
  onMinPriceChange: (next: string) => void;
  onMaxPriceChange: (next: string) => void;
  onResetAll: () => void;
}

const TRANSACTION_OPTIONS = [
  { id: "", label: "Mọi nhu cầu" },
  { id: "BUY", label: "Mua bán" },
  { id: "RENT", label: "Cho thuê" },
];

const BEDROOM_OPTIONS = [
  { id: "", label: "Mọi" },
  { id: "1", label: "1+ PN" },
  { id: "2", label: "2+ PN" },
  { id: "3", label: "3+ PN" },
  { id: "4", label: "4+ PN" },
];

/**
 * Sticky filter sidebar for /san-pham using chip buttons and clean flat surface inputs.
 */
export function ListingFilterSidebar({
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
  regionOptions,
  districts,
  propertyTypes,
  legalStatuses,
  hasActiveFilters,
  onQChange,
  onTransactionTypeChange,
  onRegionChange,
  onDistrictChange,
  onPropertyTypeChange,
  onLegalStatusChange,
  onBedroomsChange,
  onPriceUnitSwitch,
  onMinPriceChange,
  onMaxPriceChange,
  onResetAll,
}: ListingFilterSidebarProps) {
  return (
    <aside className="h-fit space-y-5 rounded-2xl bg-[var(--surface-card)] p-5 shadow-md lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
        <p className="font-display text-base font-bold text-[var(--navy-900)]">Lọc sản phẩm</p>
        <button
          type="button"
          disabled={!hasActiveFilters}
          onClick={onResetAll}
          className="inline-flex whitespace-nowrap items-center gap-1 text-xs font-semibold text-[var(--ink-600)] hover:text-[var(--navy-900)] disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bỏ lọc</span>
        </button>
      </div>

      {/* Keyword / Listing code */}
      <div>
        <label htmlFor="list-q" className="block text-xs font-semibold text-[var(--navy-900)]">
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
            onChange={(e) => onQChange(e.target.value)}
            placeholder="Thảo Điền, LG-MB…"
            className="h-10 w-full rounded-xl bg-[var(--surface-bg)] pl-9 pr-3 text-sm text-[var(--ink-900)]"
          />
        </div>
      </div>

      {/* Transaction type */}
      <fieldset className="space-y-2.5">
        <legend className="flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)]">
          <Handshake className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
          <span>Nhu cầu</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {TRANSACTION_OPTIONS.map((opt) => (
            <button
              key={opt.id || "tx-all"}
              type="button"
              aria-pressed={transactionType === opt.id}
              onClick={() => onTransactionTypeChange(opt.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                transactionType === opt.id
                  ? "bg-[var(--navy-900)] text-white"
                  : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Region chips + District selector */}
      <fieldset className="space-y-2.5">
        <legend className="flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)]">
          <MapPin className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
          <span>Khu vực</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onRegionChange("")}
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
              onClick={() => onRegionChange(r)}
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

        {districts.length > 0 && (
          <div className="pt-1">
            <label htmlFor="list-district" className="sr-only">
              Quận / Huyện
            </label>
            <select
              id="list-district"
              value={district}
              onChange={(e) => onDistrictChange(e.target.value)}
              className="w-full rounded-xl bg-[var(--surface-bg)] px-3 py-2 text-xs font-medium text-[var(--ink-900)]"
            >
              <option value="">Tất cả quận/huyện</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        )}
      </fieldset>

      {/* Property types */}
      <fieldset className="space-y-2.5">
        <legend className="flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)]">
          <Building2 className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
          <span>Loại bất động sản</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onPropertyTypeChange("")}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              propertyType === ""
                ? "bg-[var(--navy-900)] text-white"
                : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
            }`}
          >
            Mọi loại
          </button>
          {propertyTypes.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onPropertyTypeChange(t)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                propertyType === t
                  ? "bg-[var(--navy-900)] text-white"
                  : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Price range + TY/TRIEU unit toggle */}
      <fieldset className="space-y-2.5">
        <div className="flex items-center justify-between">
          <legend className="flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)]">
            <CreditCard className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
            <span>Khoảng giá</span>
          </legend>
          <div className="flex rounded-full bg-[var(--surface-bg)] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => onPriceUnitSwitch("TRIEU")}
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
              onClick={() => onPriceUnitSwitch("TY")}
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
              step={priceUnit === "TY" ? "0.5" : "1"}
              value={minPriceInput}
              onChange={(e) => onMinPriceChange(e.target.value)}
              placeholder="0"
              className="mt-0.5 w-full bg-transparent text-sm font-semibold text-[var(--navy-900)] outline-none"
            />
          </label>
          <label className="block rounded-xl bg-[var(--surface-bg)] px-3 py-2 text-[11px] text-[var(--ink-600)]">
            <span>Đến ({priceUnit === "TY" ? "tỷ" : "triệu"})</span>
            <input
              type="number"
              min="0"
              step={priceUnit === "TY" ? "0.5" : "1"}
              value={maxPriceInput}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              placeholder={priceUnit === "TY" ? "20" : "50"}
              className="mt-0.5 w-full bg-transparent text-sm font-semibold text-[var(--navy-900)] outline-none"
            />
          </label>
        </div>
      </fieldset>

      {/* Legal status */}
      <div>
        <label
          htmlFor="list-legal"
          className="flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)]"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
          <span>Pháp lý</span>
        </label>
        <select
          id="list-legal"
          value={legalStatus}
          onChange={(e) => onLegalStatusChange(e.target.value)}
          className="mt-1.5 w-full rounded-xl bg-[var(--surface-bg)] px-3 py-2 text-xs font-medium text-[var(--ink-900)]"
        >
          <option value="">Tất cả tình trạng</option>
          {legalStatuses.map((ls) => (
            <option key={ls} value={ls}>
              {ls}
            </option>
          ))}
        </select>
      </div>

      {/* Bedrooms */}
      <fieldset className="space-y-2.5">
        <legend className="flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-900)]">
          <BedDouble className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
          <span>Phòng ngủ tối thiểu</span>
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {BEDROOM_OPTIONS.map((opt) => (
            <button
              key={opt.id || "pn-all"}
              type="button"
              onClick={() => onBedroomsChange(opt.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                bedrooms === opt.id
                  ? "bg-[var(--navy-900)] text-white"
                  : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}
