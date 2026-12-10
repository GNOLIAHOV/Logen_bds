"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Home, Search, ShieldCheck } from "lucide-react";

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
  const [priceBucket, setPriceBucket] = useState("");
  const [legalSituation, setLegalSituation] = useState("buy-titled");

  const handleTabChange = (nextTab: SearchTab) => {
    setTab(nextTab);
    setPriceBucket("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());

    if (tab === "PROJECT") {
      if (region) params.set("khu_vuc", region);
      if (projectStatus) params.set("trang_thai", projectStatus);
      if (priceBucket) params.set("gia", priceBucket);
      const qs = params.toString();
      router.push(qs ? `/du-an?${qs}` : "/du-an");
      return;
    }

    if (tab === "LISTING") {
      if (transactionType) params.set("nhu_cau", transactionType);
      if (region) params.set("khu_vuc", region);
      if (priceBucket) params.set("gia", priceBucket);
      const qs = params.toString();
      router.push(qs ? `/san-pham?${qs}` : "/san-pham");
      return;
    }

    router.push(`/dich-vu?tinh_huong=${encodeURIComponent(legalSituation)}#ban-ho-so`);
  };

  return (
    <div className="w-full">
      <div
        className="inline-flex flex-wrap gap-1.5 rounded-t-2xl bg-[var(--navy-950)]/80 px-3 pt-3 pb-2.5 backdrop-blur-md"
        role="tablist"
        aria-label="Chọn nhóm tìm kiếm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "PROJECT"}
          onClick={() => handleTabChange("PROJECT")}
          className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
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
          onClick={() => handleTabChange("LISTING")}
          className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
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
          onClick={() => handleTabChange("SERVICE")}
          className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "SERVICE"
              ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
              : "bg-white/10 text-white/85 hover:bg-white/15"
          }`}
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Dịch vụ pháp lý</span>
        </button>
      </div>

      <div className="rounded-b-3xl rounded-tr-3xl bg-[var(--navy-950)]/80 p-3.5 shadow-lg backdrop-blur-md sm:p-4">
        <form onSubmit={handleSubmit} className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-5">
        {tab !== "SERVICE" ? (
          <>
            <div>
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
                    ? "Tên dự án, quận/huyện…"
                    : "Tên đường, dự án, mã tin…"
                }
                className="w-full rounded-xl border border-white/15 bg-[var(--surface-card)] px-3.5 py-2.5 text-sm leading-5 text-[var(--ink-900)] placeholder:text-[var(--ink-400)]"
              />
            </div>

            {tab === "PROJECT" ? (
              <div>
                <label htmlFor="hero-project-status" className="sr-only">
                  Trạng thái dự án
                </label>
                <select
                  id="hero-project-status"
                  value={projectStatus}
                  onChange={(e) => setProjectStatus(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[var(--surface-card)] px-3 py-2.5 text-sm leading-5 text-[var(--ink-900)]"
                >
                  <option value="">Tất cả trạng thái</option>
                  <option value="OPENING">Đang mở bán</option>
                  <option value="UPCOMING">Sắp mở bán</option>
                  <option value="HANDED_OVER">Đã bàn giao</option>
                </select>
              </div>
            ) : (
              <div>
                <label htmlFor="hero-transaction-type" className="sr-only">
                  Nhu cầu
                </label>
                <select
                  id="hero-transaction-type"
                  value={transactionType}
                  onChange={(e) => {
                    setTransactionType(e.target.value);
                    setPriceBucket("");
                  }}
                  className="w-full rounded-xl border border-white/15 bg-[var(--surface-card)] px-3 py-2.5 text-sm leading-5 text-[var(--ink-900)]"
                >
                  <option value="">Mua bán & Cho thuê</option>
                  <option value="BUY">Mua bán</option>
                  <option value="RENT">Cho thuê</option>
                </select>
              </div>
            )}

            <div>
              <label htmlFor="hero-region" className="sr-only">
                Khu vực
              </label>
              <select
                id="hero-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[var(--surface-card)] px-3 py-2.5 text-sm leading-5 text-[var(--ink-900)]"
              >
                <option value="">Tất cả khu vực</option>
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="hero-price" className="sr-only">
                Mức giá
              </label>
              <select
                id="hero-price"
                value={priceBucket}
                onChange={(e) => setPriceBucket(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[var(--surface-card)] px-3 py-2.5 text-sm leading-5 text-[var(--ink-900)]"
              >
                <option value="">Mức giá dự kiến</option>
                {tab === "LISTING" && transactionType === "RENT" ? (
                  <>
                    <option value="0-15">Dưới 15 triệu/tháng</option>
                    <option value="15-30">Từ 15 đến 30 triệu/tháng</option>
                    <option value="30-999">Trên 30 triệu/tháng</option>
                  </>
                ) : (
                  <>
                    <option value="0-5000">Dưới 5 tỷ</option>
                    <option value="5000-10000">Từ 5 đến 10 tỷ</option>
                    <option value="10000-999999">Trên 10 tỷ</option>
                  </>
                )}
              </select>
            </div>
          </>
        ) : (
          <div className="md:col-span-2 lg:col-span-4">
            <label htmlFor="hero-legal-situation" className="sr-only">
              Chọn tình huống giao dịch
            </label>
            <select
              id="hero-legal-situation"
              value={legalSituation}
              onChange={(e) => setLegalSituation(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[var(--surface-card)] px-3.5 py-2.5 text-sm leading-5 text-[var(--ink-900)]"
            >
              <option value="buy-titled">Mua nhà đất đã có sổ hồng / sổ đỏ</option>
              <option value="buy-spa">Mua lại căn hộ đang Hợp đồng mua bán</option>
              <option value="sell-property">Chuẩn bị hồ sơ bán bất động sản</option>
              <option value="rent-property">Kiểm tra hợp đồng thuê nhà, căn hộ</option>
            </select>
          </div>
        )}

        <button
          type="submit"
          className="inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-xl bg-[var(--gold-500)] px-4 py-2.5 text-sm font-bold leading-5 text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)] md:col-span-2 lg:col-span-1"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>
            {tab === "PROJECT"
              ? "Tìm dự án"
              : tab === "LISTING"
                ? "Tìm sản phẩm"
                : "Xem hồ sơ pháp lý"}
          </span>
        </button>
      </form>
      </div>
    </div>
  );
}
