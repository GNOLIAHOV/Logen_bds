"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
  { href: "/san-pham", label: "Tất cả sản phẩm" },
  { href: "/san-pham?nhu_cau=BUY", label: "Mua bán" },
  { href: "/san-pham?nhu_cau=RENT", label: "Cho thuê" },
  { href: "/san-pham?loai=Căn hộ", label: "Căn hộ" },
  { href: "/san-pham?loai=Nhà phố", label: "Nhà phố" },
  { href: "/san-pham?loai=Biệt thự", label: "Biệt thự" },
  { href: "/san-pham?loai=Đất nền", label: "Đất nền" },
];

const TRAILING_LINKS = [
  { href: "/dich-vu", label: "Dịch vụ" },
  { href: "/tin-tuc", label: "Tin tức" },
  { href: "/lien-he", label: "Liên hệ" },
];

export function SiteHeader({ brandName }: SiteHeaderProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const dropdownOpen = hoverOpen || pinnedOpen;

  const closeDropdown = () => {
    setHoverOpen(false);
    setPinnedOpen(false);
  };

  useEffect(() => {
    if (!isHome) {
      setScrolled(false);
      return;
    }
    const updateScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, [isHome]);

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

  const { savedSlugs, compareSlugs, hydrated } = useSavedCompare();
  const totalBadge = hydrated ? new Set([...savedSlugs, ...compareSlugs]).size : 0;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const isLightGlass = isHome && scrolled;
  const isTransparentHero = isHome && !scrolled;

  const headerClass = isHome
    ? isLightGlass
      ? "fixed inset-x-0 top-0 z-40 transition-[background-color,color] duration-300"
      : "fixed inset-x-0 top-0 z-40 text-white transition-[background-color,color] duration-300"
    : "sticky top-0 z-40 border-b border-white/10 bg-[var(--navy-950)]/95 text-white backdrop-blur-md";

  const innerBarClass = isLightGlass
    ? "container-logen flex h-16 items-center justify-between gap-4 bg-[var(--glass-nav)] text-[var(--navy-900)] shadow-md backdrop-blur-md lg:max-w-[1340px] lg:rounded-b-3xl"
    : "container-logen flex h-16 items-center justify-between gap-4";

  const linkClass = (active: boolean) => {
    if (isLightGlass) {
      return active
        ? "text-[var(--gold-600)] font-semibold"
        : "text-[var(--navy-900)] hover:bg-[var(--navy-900)]/5 hover:text-[var(--gold-600)]";
    }
    if (isTransparentHero) {
      return active
        ? "border-b-2 border-[var(--gold-400)] text-white drop-shadow-sm"
        : "text-white/90 drop-shadow-sm hover:bg-white/10 hover:text-[var(--gold-400)]";
    }
    return active
      ? "text-[var(--gold-400)]"
      : "text-white/85 hover:bg-white/10 hover:text-white";
  };

  return (
    <header
      className={headerClass}
      style={isTransparentHero ? { background: "var(--hero-top-scrim)" } : undefined}
    >
      <div className={innerBarClass}>
        <Link
          href="/"
          className={`flex items-center gap-2.5 font-display text-lg font-bold tracking-tight whitespace-nowrap ${
            isLightGlass ? "text-[var(--navy-900)]" : "text-white"
          }`}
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
              className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${linkClass(
                isActive(item.href),
              )}`}
            >
              {item.label}
            </Link>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setHoverOpen(true)}
            onMouseLeave={closeDropdown}
          >
            <div className="flex items-center">
              <Link
                href="/san-pham"
                onClick={closeDropdown}
                className={`rounded-l-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${linkClass(
                  isActive("/san-pham"),
                )}`}
              >
                Sản phẩm
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (pinnedOpen) {
                    closeDropdown();
                  } else {
                    setPinnedOpen(true);
                  }
                }}
                aria-expanded={dropdownOpen}
                aria-label="Mở danh mục sản phẩm"
                className={`rounded-r-lg py-2 pr-2 pl-0.5 transition-colors ${linkClass(
                  isActive("/san-pham"),
                )}`}
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {dropdownOpen && (
              <div className="absolute left-0 top-full w-56 rounded-xl border border-white/15 bg-[var(--navy-900)] p-1.5 shadow-lg">
                {PRODUCT_SUBMENU.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    onClick={closeDropdown}
                    className="block rounded-lg px-3 py-2 text-sm text-white/90 transition-colors hover:bg-white/10 hover:text-[var(--gold-400)]"
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {TRAILING_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${linkClass(
                isActive(item.href),
              )}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/so-sanh"
            aria-label={`Tin đã lưu và so sánh (${totalBadge})`}
            className={`relative flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
              isLightGlass
                ? "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--navy-900)] hover:border-[var(--gold-500)]"
                : "border-white/20 text-white/90 hover:border-[var(--gold-400)] hover:text-white"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isLightGlass ? "text-[var(--gold-600)]" : "text-[var(--gold-400)]"}`}
              aria-hidden="true"
            />
            <span>Đã lưu</span>
            {totalBadge > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--gold-500)] px-1.5 text-xs font-bold text-[var(--navy-950)]">
                {totalBadge}
              </span>
            )}
          </Link>

          <Link
            href="/dang-tin"
            className="lgn-btn-sheen rounded-full bg-[var(--gold-500)] px-4 py-2 text-sm font-semibold whitespace-nowrap text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
          >
            Đăng tin
          </Link>

          <Link
            href="/lien-he"
            className={`lgn-btn-sheen rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ${
              isLightGlass
                ? "bg-[var(--navy-900)] text-white hover:bg-[var(--navy-800)]"
                : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            Nhận tư vấn
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/so-sanh"
            aria-label={`Tin đã lưu (${totalBadge})`}
            className={`relative flex h-9 items-center gap-1 rounded-full border px-2.5 text-xs font-medium ${
              isLightGlass
                ? "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--navy-900)]"
                : "border-white/20 text-white"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isLightGlass ? "text-[var(--gold-600)]" : "text-[var(--gold-400)]"}`}
              aria-hidden="true"
            />
            <span>{totalBadge}</span>
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className={`flex h-10 w-10 items-center justify-center rounded-lg border ${
              isLightGlass
                ? "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--navy-900)]"
                : "border-white/20 text-white"
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
              { href: "/san-pham", label: "Sản phẩm (Tất cả)" },
              { href: "/san-pham?nhu_cau=BUY", label: "Mua bán bất động sản" },
              { href: "/san-pham?nhu_cau=RENT", label: "Cho thuê bất động sản" },
              { href: "/dich-vu", label: "Dịch vụ pháp lý" },
              { href: "/tin-tuc", label: "Tin tức" },
              { href: "/so-sanh", label: `Tin đã lưu & So sánh (${totalBadge})` },
              { href: "/lien-he", label: "Liên hệ" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-white/90 hover:bg-white/10"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-2">
              <Link
                href="/dang-tin"
                onClick={() => setMobileOpen(false)}
                className="rounded-full bg-[var(--gold-500)] py-2.5 text-center text-sm font-semibold text-[var(--navy-950)]"
              >
                Đăng tin
              </Link>
              <Link
                href="/lien-he"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-white/25 py-2.5 text-center text-sm font-semibold text-white"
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
