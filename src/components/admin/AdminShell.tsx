"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Building2,
  ClipboardCheck,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo, LogenMark } from "@/components/ui/BrandLogo";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  brandName: string;
  pendingCount: number;
  newLeadCount: number;
  children: React.ReactNode;
}

interface NavGroup {
  groupLabel: string;
  items: {
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
    badge: number;
  }[];
}

const ROUTE_TITLES: { match: string; exact?: boolean; title: string }[] = [
  { match: "/admin", exact: true, title: "Tổng quan vận hành" },
  { match: "/admin/duyet-tin", title: "Duyệt tin chủ nhà" },
  { match: "/admin/khach-hang", title: "Khách liên hệ" },
  { match: "/admin/san-pham", title: "Quản lý sản phẩm" },
  { match: "/admin/du-an", title: "Quản lý dự án" },
  { match: "/admin/tin-tuc", title: "Quản lý tin tức" },
  { match: "/admin/cai-dat", title: "Cài đặt & Bảo mật" },
];

export function AdminShell({
  adminName,
  adminEmail,
  brandName,
  pendingCount,
  newLeadCount,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileNavOpen]);

  const navGroups: NavGroup[] = [
    {
      groupLabel: "Điều hành",
      items: [
        { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, badge: 0 },
        { href: "/admin/duyet-tin", label: "Duyệt tin chủ nhà", icon: ClipboardCheck, badge: pendingCount },
        { href: "/admin/khach-hang", label: "Khách liên hệ", icon: Users, badge: newLeadCount },
      ],
    },
    {
      groupLabel: "Nội dung",
      items: [
        { href: "/admin/san-pham", label: "Sản phẩm", icon: Home, badge: 0 },
        { href: "/admin/du-an", label: "Dự án", icon: Building2, badge: 0 },
        { href: "/admin/tin-tuc", label: "Tin tức", icon: Newspaper, badge: 0 },
      ],
    },
    {
      groupLabel: "Hệ thống",
      items: [
        { href: "/admin/cai-dat", label: "Cài đặt", icon: Settings, badge: 0 },
      ],
    },
  ];

  const activeTopTitle =
    ROUTE_TITLES.find((r) =>
      r.exact ? pathname === r.match : pathname.startsWith(r.match),
    )?.title || `Quản trị ${brandName}`;

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      toast.info("Đã đăng xuất khỏi cổng quản trị.");
    } catch {
      toast.error("Không thể kết nối khi đăng xuất.");
    } finally {
      setMobileNavOpen(false);
      router.push("/admin/login");
      router.refresh();
    }
  };

  const renderLinks = () => (
    <nav className="space-y-5" aria-label="Điều hướng quản trị">
      {navGroups.map((group) => (
        <div key={group.groupLabel} className="space-y-1">
          <p className="px-3.5 pb-1 text-xs font-medium text-white/45">
            {group.groupLabel}
          </p>
          {group.items.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--gold-500)] font-semibold text-[var(--navy-950)]"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      active
                        ? "bg-[var(--navy-950)] text-[var(--gold-400)]"
                        : "bg-[var(--gold-500)] text-[var(--navy-950)]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[var(--surface-bg)] lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden flex-col justify-between bg-[var(--navy-950)] p-5 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-y-auto">
        <div className="space-y-7">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <Link href="/admin" className="whitespace-nowrap">
              <BrandLogo brandName={brandName} tone="dark" size="md" />
            </Link>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-[var(--gold-400)]">
              Quản trị
            </span>
          </div>

          {renderLinks()}
        </div>

        <div className="space-y-3 rounded-2xl bg-white/5 p-3.5">
          <div className="text-xs">
            <p className="font-semibold text-white">{adminName}</p>
            <p className="mt-0.5 truncate text-white/60">{adminEmail}</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 whitespace-nowrap items-center justify-center gap-1.5 rounded-full bg-white/10 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xem web</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex flex-1 whitespace-nowrap items-center justify-center gap-1.5 rounded-full bg-white/10 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--danger-700)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-col">
        {/* Desktop Sticky Topbar */}
        <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b border-[var(--border-subtle)]/80 bg-[var(--surface-bg)]/95 px-8 backdrop-blur-sm lg:flex">
          <p className="font-display text-sm font-semibold text-[var(--navy-900)]">
            {activeTopTitle}
          </p>
          <div className="flex items-center gap-2.5">
            {pendingCount > 0 && (
              <Link
                href="/admin/duyet-tin"
                prefetch={true}
                className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-100)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-500)]"
              >
                <ClipboardCheck className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                <span>{pendingCount} tin chờ duyệt</span>
              </Link>
            )}
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--surface-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-900)] shadow-sm transition-colors hover:bg-[var(--gold-100)]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
              <span>Xem trang chủ</span>
            </Link>
          </div>
        </header>

        {/* Mobile Sticky Topbar + Drawer */}
        <div className="sticky top-0 z-20 lg:hidden">
          <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3">
            <Link href="/admin" className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--navy-900)]">
              <LogenMark size="sm" tone="light" />
              <span>Quản trị {brandName}</span>
            </Link>
            <button
              type="button"
              aria-label={mobileNavOpen ? "Đóng menu quản trị" : "Mở menu quản trị"}
              aria-expanded={mobileNavOpen}
              aria-controls="admin-mobile-nav"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="rounded-xl bg-[var(--surface-bg)] p-2 text-[var(--navy-900)]"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </header>

          {mobileNavOpen && (
            <>
              <div
                className="fixed inset-0 top-[57px] z-10 bg-black/40 lg:hidden"
                aria-hidden="true"
                onClick={() => setMobileNavOpen(false)}
              />
              <div
                id="admin-mobile-nav"
                className="relative z-20 max-h-[calc(100dvh-57px)] overflow-y-auto bg-[var(--navy-950)] p-4 text-white shadow-lg"
              >
                {renderLinks()}
                <div className="mt-4 flex gap-2 border-t border-white/10 pt-3">
                  <Link
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 whitespace-nowrap rounded-full bg-white/10 py-2 text-center text-xs font-semibold"
                  >
                    Xem web
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex-1 whitespace-nowrap rounded-full bg-white/10 py-2 text-xs font-semibold"
                  >
                    Đăng xuất
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
