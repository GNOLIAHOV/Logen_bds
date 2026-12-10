"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Building2, ChevronDown, Heart, Menu, X } from "lucide-react";
import { useSavedCompare } from "@/components/providers/SavedCompareProvider";

interface SiteHeaderProps {
  brandName: string;
}

const NAV_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/gioi-thieu", label: "Giới thiệu" },
  { href: "/du-an", label: "Dự án" },
];

const PRODUCT_SUBMENU = [
  { href: "/san-pham?nhom=CAN_HO#danh-sach-san-pham", label: "Căn hộ" },
  { href: "/san-pham?nhom=NHA_DAT#danh-sach-san-pham", label: "Nhà đất" },
];

const TRAILING_LINKS = [
  { href: "/dich-vu", label: "Dịch vụ" },
  { href: "/tin-tuc", label: "Tin tức" },
  { href: "/lien-he", label: "Liên hệ" },
];

export function SiteHeader({ brandName }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const dropdownOpen = hoverOpen || pinnedOpen;

  const closeDropdown = () => {
    setHoverOpen(false);
    setPinnedOpen(false);
  };

  useEffect(() => {
    if (!mobileOpen && !dropdownOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        closeDropdown();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, dropdownOpen]);

  useEffect(() => {
    if (!pinnedOpen) return;
    const onMouseDown = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        event.target instanceof Node &&
        !dropdownRef.current.contains(event.target)
      ) {
        setPinnedOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [pinnedOpen]);

  const { savedSlugs, compareSlugs, hydrated } = useSavedCompare();
  const totalBadge = hydrated ? new Set([...savedSlugs, ...compareSlugs]).size : 0;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[var(--navy-950)]/95 text-white backdrop-blur-md">
      <div className="container-logen flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--gold-500)] text-[var(--navy-950)]">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>{brandName}</span>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive(item.href)
                  ? "text-[var(--gold-400)]"
                  : "text-white/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setHoverOpen(true)}
            onMouseLeave={() => setHoverOpen(false)}
          >
            <div className="flex items-center">
              <Link
                href="/san-pham"
                onClick={closeDropdown}
                className={`rounded-l-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive("/san-pham")
                    ? "text-[var(--gold-400)]"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                Sản phẩm
              </Link>
              <button
                type="button"
                onClick={() => setPinnedOpen((v) => !v)}
                aria-expanded={dropdownOpen}
                aria-label="Mở danh mục sản phẩm"
                className={`rounded-r-lg py-2 pr-2 pl-0.5 transition-colors ${
                  isActive("/san-pham")
                    ? "text-[var(--gold-400)]"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <ChevronDown
                  className={`h-4 w-4 ${dropdownOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {dropdownOpen && (
              <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2.5">
                <div className="min-w-[184px] rounded-2xl bg-[var(--surface-card)] p-2 text-[var(--navy-900)] shadow-lg">
                  {PRODUCT_SUBMENU.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => {
                        closeDropdown();
                        if (pathname === "/san-pham") {
                          requestAnimationFrame(() => {
                            document.getElementById("danh-sach-san-pham")?.scrollIntoView();
                          });
                        }
                      }}
                      className="flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold whitespace-nowrap text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)] hover:text-[var(--gold-600)]"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {TRAILING_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive(item.href)
                  ? "text-[var(--gold-400)]"
                  : "text-white/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/so-sanh"
            aria-label={`Tin đã lưu và so sánh (${totalBadge})`}
            className="relative flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-sm font-medium text-white/90 whitespace-nowrap transition-colors hover:border-[var(--gold-400)] hover:text-white"
          >
            <Heart className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            <span>Đã lưu</span>
            {totalBadge > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--gold-500)] px-1.5 text-xs font-bold text-[var(--navy-950)]">
                {totalBadge}
              </span>
            )}
          </Link>

          <Link
            href="/dang-tin"
            className="rounded-full bg-[var(--gold-500)] px-4 py-2 text-sm font-semibold whitespace-nowrap text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
          >
            Đăng tin
          </Link>

          <Link
            href="/lien-he"
            className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/20"
          >
            Nhận tư vấn
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/so-sanh"
            aria-label={`Tin đã lưu (${totalBadge})`}
            className="relative flex h-9 items-center gap-1 rounded-full border border-white/20 px-2.5 text-xs font-medium text-white"
          >
            <Heart className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            <span>{totalBadge}</span>
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[var(--navy-900)] px-5 py-4 text-white lg:hidden">
          <div className="flex flex-col gap-1">
            {[
              { href: "/", label: "Trang chủ" },
              { href: "/gioi-thieu", label: "Giới thiệu" },
              { href: "/du-an", label: "Dự án" },
              { href: "/san-pham", label: "Tất cả sản phẩm" },
              { href: "/san-pham?nhom=CAN_HO#danh-sach-san-pham", label: "Căn hộ" },
              { href: "/san-pham?nhom=NHA_DAT#danh-sach-san-pham", label: "Nhà đất" },
              { href: "/san-pham?nhu_cau=BUY#danh-sach-san-pham", label: "Mua bán bất động sản" },
              { href: "/san-pham?nhu_cau=RENT#danh-sach-san-pham", label: "Cho thuê bất động sản" },
              { href: "/dich-vu", label: "Dịch vụ pháp lý" },
              { href: "/tin-tuc", label: "Tin tức" },
              { href: "/so-sanh", label: `Tin đã lưu & So sánh (${totalBadge})` },
              { href: "/lien-he", label: "Liên hệ" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap text-white/90 hover:bg-white/10"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-2">
              <Link
                href="/dang-tin"
                onClick={() => setMobileOpen(false)}
                className="rounded-full bg-[var(--gold-500)] py-2.5 text-center text-sm font-semibold whitespace-nowrap text-[var(--navy-950)]"
              >
                Đăng tin
              </Link>
              <Link
                href="/lien-he"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-white/25 py-2.5 text-center text-sm font-semibold whitespace-nowrap text-white"
              >
                Nhận tư vấn
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
