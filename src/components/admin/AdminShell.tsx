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

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  brandName: string;
  pendingCount: number;
  newLeadCount: number;
  children: React.ReactNode;
}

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

  const navItems = [
    { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, badge: 0 },
    { href: "/admin/duyet-tin", label: "Duyệt tin chủ nhà", icon: ClipboardCheck, badge: pendingCount },
    { href: "/admin/san-pham", label: "Sản phẩm", icon: Home, badge: 0 },
    { href: "/admin/du-an", label: "Dự án", icon: Building2, badge: 0 },
    { href: "/admin/khach-hang", label: "Khách liên hệ", icon: Users, badge: newLeadCount },
    { href: "/admin/tin-tuc", label: "Tin tức", icon: Newspaper, badge: 0 },
    { href: "/admin/cai-dat", label: "Cài đặt", icon: Settings, badge: 0 },
  ];

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    toast.info("Đã đăng xuất khỏi cổng quản trị.");
    router.push("/admin/login");
    router.refresh();
  };

  const renderLinks = () => (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileNavOpen(false)}
            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-[var(--gold-500)] font-semibold text-[var(--navy-950)]"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-4 w-4" aria-hidden="true" />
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
    </nav>
  );

  return (
    <div className="min-h-screen bg-[var(--surface-bg)] lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Desktop Sidebar */}
      <aside className="hidden flex-col justify-between bg-[var(--navy-950)] p-5 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-y-auto">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--gold-500)] text-[var(--navy-950)]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-base font-bold">Quản trị {brandName}</p>
              <p className="text-[11px] text-white/60">Tài khoản quản trị viên</p>
            </div>
          </div>

          {renderLinks()}
        </div>

        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="text-xs">
            <p className="font-semibold text-white">{adminName}</p>
            <p className="truncate text-white/60">{adminEmail}</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/20 py-2 text-xs font-medium text-white/90 hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xem web</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/10 py-2 text-xs font-medium text-white hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thoát</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-col">
        <div className="sticky top-0 z-20 lg:hidden">
          <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3">
            <span className="font-display text-base font-bold text-[var(--navy-900)]">
              Quản trị {brandName}
            </span>
            <button
              type="button"
              aria-label={mobileNavOpen ? "Đóng menu quản trị" : "Mở menu quản trị"}
              aria-expanded={mobileNavOpen}
              aria-controls="admin-mobile-nav"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--navy-900)]"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </header>

          {mobileNavOpen && (
            <div id="admin-mobile-nav" className="border-b border-white/10 bg-[var(--navy-950)] p-4 text-white shadow-lg">
              {renderLinks()}
              <div className="mt-4 flex gap-2 border-t border-white/10 pt-3">
                <Link
                  href="/"
                  className="flex-1 rounded-lg border border-white/20 py-2 text-center text-xs"
                >
                  Xem web
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 rounded-lg bg-white/10 py-2 text-xs"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          )}
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
