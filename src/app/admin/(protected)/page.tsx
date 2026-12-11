import Link from "next/link";
import {
  Building2,
  ChevronRight,
  ClipboardCheck,
  Home,
  Newspaper,
  Settings,
  Users,
} from "lucide-react";
import { ADMIN_BTN_GOLD, ADMIN_CARD, AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { prisma } from "@/lib/db";
import { formatPriceMillion, LEAD_TYPE_LABELS, LISTING_STATUS_LABELS } from "@/lib/format";
import { getCachedAdminBadgeCounts } from "@/lib/public-cache";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    badges,
    publishedListingsCount,
    openingProjectsCount,
    recentSubmissions,
    recentLeads,
  ] = await Promise.all([
    getCachedAdminBadgeCounts(),
    prisma.listing.count({ where: { status: "PUBLISHED" } }),
    prisma.project.count({ where: { status: "OPENING" } }),
    prisma.listing.findMany({
      where: { source: "OWNER_SUBMISSION", status: { in: ["PENDING", "NEEDS_INFO"] } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.lead.findMany({
      where: { status: "NEW" },
      orderBy: { createdAt: "desc" },
      include: {
        project: { select: { name: true } },
        listing: { select: { code: true, title: true } },
      },
      take: 5,
    }),
  ]);
  const pendingCount = badges.pendingCount;
  const newLeadsCount = badges.newLeadCount;

  const stats = [
    {
      label: "Tin chờ duyệt",
      value: pendingCount,
      href: "/admin/duyet-tin",
      icon: ClipboardCheck,
      accent: "bg-[var(--gold-100)] text-[var(--navy-900)]",
    },
    {
      label: "Khách liên hệ mới",
      value: newLeadsCount,
      href: "/admin/khach-hang",
      icon: Users,
      accent: "bg-[var(--warning-100)] text-[var(--warning-700)]",
    },
    {
      label: "Sản phẩm đang mở",
      value: publishedListingsCount,
      href: "/admin/san-pham",
      icon: Home,
      accent: "bg-[var(--success-100)] text-[var(--success-700)]",
    },
    {
      label: "Dự án đang mở bán",
      value: openingProjectsCount,
      href: "/admin/du-an",
      icon: Building2,
      accent: "bg-[var(--surface-slate)] text-[var(--navy-900)]",
    },
  ];

  const quickModules = [
    { href: "/admin/san-pham", label: "Quản lý sản phẩm", desc: "Cập nhật căn hộ, nhà đất hiển thị", icon: Home },
    { href: "/admin/du-an", label: "Quản lý dự án", desc: "Chỉnh tiến độ, mặt bằng và tọa độ", icon: Building2 },
    { href: "/admin/tin-tuc", label: "Quản lý tin tức", desc: "Đăng bài thị trường và hướng dẫn pháp lý", icon: Newspaper },
    { href: "/admin/cai-dat", label: "Cài đặt & Bảo mật", desc: "Thông tin liên hệ và đổi mật khẩu OTP", icon: Settings },
  ];

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Tổng quan"
        subtitle="Theo dõi tin chờ duyệt, khách liên hệ và danh mục đang mở."
        actions={
          <Link href="/admin/duyet-tin" className={ADMIN_BTN_GOLD}>
            <span>Xem tin chờ duyệt</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              prefetch={true}
              className="flex items-center justify-between rounded-3xl bg-[var(--surface-card)] p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--ink-600)]">{s.label}</p>
                <p className="mt-1.5 font-display text-3xl font-semibold text-[var(--navy-900)]">
                  {s.value}
                </p>
              </div>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${s.accent}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={`min-w-0 ${ADMIN_CARD}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Tin chờ duyệt
            </h2>
            <Link
              href="/admin/duyet-tin"
              className="inline-flex whitespace-nowrap items-center gap-1 text-xs font-semibold text-[var(--gold-600)] hover:text-[var(--navy-900)]"
            >
              <span>Mở mục duyệt tin</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentSubmissions.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--ink-600)]">
              Chưa có tin chờ duyệt.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {recentSubmissions.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 sm:flex-nowrap"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--ink-900)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap gap-x-2.5 text-xs text-[var(--ink-600)]">
                      <span>{item.submissionCode || item.code}</span>
                      <span>
                        {item.ownerName} ({item.ownerPhone})
                      </span>
                      <span>{formatPriceMillion(item.priceMillion, item.transactionType)}</span>
                    </p>
                  </div>
                  <Link
                    href={`/admin/duyet-tin?id=${item.id}`}
                    className="shrink-0 whitespace-nowrap rounded-full bg-[var(--navy-900)] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
                  >
                    {LISTING_STATUS_LABELS[item.status] || "Duyệt"}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`min-w-0 ${ADMIN_CARD}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Khách liên hệ mới
            </h2>
            <Link
              href="/admin/khach-hang"
              className="inline-flex whitespace-nowrap items-center gap-1 text-xs font-semibold text-[var(--gold-600)] hover:text-[var(--navy-900)]"
            >
              <span>Xem tất cả</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--ink-600)]">
              Chưa có khách liên hệ.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {recentLeads.map((lead) => (
                <li
                  key={lead.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 sm:flex-nowrap"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--ink-900)]">
                      {lead.fullName} ({lead.phone})
                    </p>
                    <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-[var(--ink-600)]">
                      <span>{LEAD_TYPE_LABELS[lead.type] || lead.type}</span>
                      <span>{lead.topic}</span>
                      {lead.listing && <span>{lead.listing.code}</span>}
                      {lead.project && <span>{lead.project.name}</span>}
                    </p>
                  </div>
                  <Link
                    href="/admin/khach-hang"
                    className="shrink-0 whitespace-nowrap rounded-full bg-[var(--surface-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)]"
                  >
                    Xử lý
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickModules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              prefetch={true}
              className="flex items-start gap-3.5 rounded-3xl bg-[var(--surface-card)] p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-slate)] text-[var(--navy-900)]">
                <Icon className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[var(--navy-900)]">{mod.label}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-600)]">{mod.desc}</p>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
