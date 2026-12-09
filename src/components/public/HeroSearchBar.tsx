"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, ChevronDown, Home, Search, ShieldCheck } from "lucide-react";

interface HeroSearchBarProps {
  regions: string[];
}

type SearchTab = "PROJECT" | "LISTING" | "SERVICE";

export function HeroSearchBar({ regions }: HeroSearchBarProps) {
  const router = useRouter();
  const [tab, setTab] = useState<SearchTab>("PROJECT");
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const [projectStatus, setProjectStatus] = useState("");
  const [transactionType, setTransactionType] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [priceBucket, setPriceBucket] = useState("");
  const [legalSituation, setLegalSituation] = useState("buy-titled");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());

    if (tab === "PROJECT") {
      if (region) params.set("khu_vuc", region);
      if (projectStatus) params.set("trang_thai", projectStatus);
      if (propertyType) params.set("loai", propertyType);
      if (priceBucket) params.set("gia", priceBucket);
      const qs = params.toString();
      router.push(qs ? `/du-an?${qs}` : "/du-an");
      return;
    }

    if (tab === "LISTING") {
      if (transactionType) params.set("nhu_cau", transactionType);
      if (region) params.set("khu_vuc", region);
      if (propertyType) params.set("loai", propertyType);
      if (priceBucket) params.set("gia", priceBucket);
      const qs = params.toString();
      router.push(qs ? `/san-pham?${qs}` : "/san-pham");
      return;
    }

    router.push(`/dich-vu?tinh_huong=${encodeURIComponent(legalSituation)}#ban-ho-so`);
  };

  return (
    <div className="w-full rounded-2xl border border-white/20 bg-[var(--navy-950)]/85 p-3 shadow-2xl backdrop-blur-md sm:p-4">
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Chọn nhóm tìm kiếm">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "PROJECT"}
          onClick={() => setTab("PROJECT")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "PROJECT"
              ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
              : "bg-white/10 text-white/85 hover:bg-white/15"
          }`}
        >
          <Building2 className="h-4 w-4" aria-hidden="true" />
          <span>Dự án</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "LISTING"}
          onClick={() => setTab("LISTING")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "LISTING"
              ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
              : "bg-white/10 text-white/85 hover:bg-white/15"
          }`}
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Sản phẩm</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "SERVICE"}
          onClick={() => setTab("SERVICE")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "SERVICE"
              ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
              : "bg-white/10 text-white/85 hover:bg-white/15"
          }`}
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Dịch vụ pháp lý</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-5">
        {tab !== "SERVICE" ? (
          <>
            <div className="lg:col-span-1">
              <label htmlFor="hero-search-q" className="sr-only">
                Từ khóa tìm kiếm
              </label>
              <input
                id="hero-search-q"
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={
                  tab === "PROJECT"
                    ? "Tên dự án, quận/huyện..."
                    : "Tên đường, dự án, mã tin..."
                }
                className="h-11 w-full rounded-xl border border-white/15 bg-white px-3.5 text-sm text-[var(--ink-900)] placeholder:text-[var(--ink-400)]"
              />
            </div>

            {tab === "PROJECT" ? (
              <div className="relative">
                <label htmlFor="hero-project-status" className="sr-only">
                  Trạng thái dự án
                </label>
                <select
                  id="hero-project-status"
                  value={projectStatus}
                  onChange={(e) => setProjectStatus(e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-white/15 bg-white pl-3.5 pr-9 text-sm text-[var(--ink-900)]"
                >
                  <option value="">Tất cả trạng thái</option>
                  <option value="OPENING">Đang mở bán</option>
                  <option value="UPCOMING">Sắp mở bán</option>
                  <option value="HANDED_OVER">Đã bàn giao</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-600)]"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div className="relative">
                <label htmlFor="hero-transaction-type" className="sr-only">
                  Nhu cầu
                </label>
                <select
                  id="hero-transaction-type"
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-white/15 bg-white pl-3.5 pr-9 text-sm text-[var(--ink-900)]"
                >
                  <option value="">Mua bán & Cho thuê</option>
                  <option value="BUY">Mua bán</option>
                  <option value="RENT">Cho thuê</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-600)]"
                  aria-hidden="true"
                />
              </div>
            )}

            <div className="relative">
              <label htmlFor="hero-region" className="sr-only">
                Khu vực
              </label>
              <select
                id="hero-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-white/15 bg-white pl-3.5 pr-9 text-sm text-[var(--ink-900)]"
              >
                <option value="">Tất cả khu vực</option>
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-600)]"
                aria-hidden="true"
              />
            </div>

            <div className="relative">
              <label htmlFor="hero-price" className="sr-only">
                Mức giá
              </label>
              <select
                id="hero-price"
                value={priceBucket}
                onChange={(e) => setPriceBucket(e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-white/15 bg-white pl-3.5 pr-9 text-sm text-[var(--ink-900)]"
              >
                <option value="">Mức giá dự kiến</option>
                {tab === "LISTING" && transactionType === "RENT" ? (
                  <>
                    <option value="0-15">Dưới 15 triệu/tháng</option>
                    <option value="15-30">15 – 30 triệu/tháng</option>
                    <option value="30-999">Trên 30 triệu/tháng</option>
                  </>
                ) : (
                  <>
                    <option value="0-5000">Dưới 5 tỷ</option>
                    <option value="5000-10000">5 – 10 tỷ</option>
                    <option value="10000-999999">Trên 10 tỷ</option>
                  </>
                )}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-600)]"
                aria-hidden="true"
              />
            </div>
          </>
        ) : (
          <div className="relative md:col-span-2 lg:col-span-4">
            <label htmlFor="hero-legal-situation" className="sr-only">
              Chọn tình huống giao dịch
            </label>
            <select
              id="hero-legal-situation"
              value={legalSituation}
              onChange={(e) => setLegalSituation(e.target.value)}
              className="h-11 w-full appearance-none rounded-xl border border-white/15 bg-white pl-3.5 pr-9 text-sm text-[var(--ink-900)]"
            >
              <option value="buy-titled">Mua nhà đất đã có sổ hồng / sổ đỏ</option>
              <option value="buy-spa">Mua lại căn hộ đang Hợp đồng mua bán</option>
              <option value="sell-property">Chuẩn bị hồ sơ bán bất động sản</option>
              <option value="rent-property">Kiểm tra hợp đồng thuê nhà, căn hộ</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-600)]"
              aria-hidden="true"
            />
          </div>
        )}

        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gold-500)] px-4 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)] md:col-span-2 lg:col-span-1"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>
            {tab === "PROJECT"
              ? "Tìm dự án"
              : tab === "LISTING"
                ? "Tìm sản phẩm"
                : "Mở bàn hồ sơ"}
          </span>
        </button>
      </form>
    </div>
  );
}
