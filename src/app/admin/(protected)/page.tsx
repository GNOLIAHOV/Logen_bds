import Link from "next/link";
import { Building2, ClipboardCheck, Home, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatPriceMillion, LEAD_TYPE_LABELS, LISTING_STATUS_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    pendingCount,
    newLeadsCount,
    publishedListingsCount,
    openingProjectsCount,
    recentSubmissions,
    recentLeads,
  ] = await Promise.all([
    prisma.listing.count({
      where: { source: "OWNER_SUBMISSION", status: { in: ["PENDING", "NEEDS_INFO"] } },
    }),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.listing.count({ where: { status: "PUBLISHED" } }),
    prisma.project.count({ where: { status: "OPENING" } }),
    prisma.listing.findMany({
      where: { source: "OWNER_SUBMISSION", status: { in: ["PENDING", "NEEDS_INFO"] } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        project: { select: { name: true } },
        listing: { select: { code: true, title: true } },
      },
      take: 5,
    }),
  ]);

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
      accent: "bg-[var(--surface-muted)] text-[var(--navy-900)]",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
          Bảng điều khiển quản trị
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-600)]">
          Theo dõi tin chủ nhà gửi mới, yêu cầu khách hàng và tình trạng giỏ hàng trong ngày.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 transition-shadow hover:shadow-md"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--ink-600)]">{s.label}</p>
                <p className="mt-1 font-display text-3xl font-extrabold text-[var(--navy-900)]">
                  {s.value}
                </p>
              </div>
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.accent}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Pending submissions */}
        <section className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Tin chủ nhà chờ duyệt
            </h2>
            <Link
              href="/admin/duyet-tin"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--navy-700)] hover:underline"
            >
              <span>Mở bàn duyệt tin</span>
            </Link>
          </div>

          {recentSubmissions.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--ink-600)]">
              Hiện không có tin nào đang chờ duyệt.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {recentSubmissions.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 sm:flex-nowrap">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--ink-900)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap gap-x-2.5 text-xs text-[var(--ink-600)]">
                      <span>{item.submissionCode || item.code}</span>
                      <span>{item.ownerName} ({item.ownerPhone})</span>
                      <span>{formatPriceMillion(item.priceMillion, item.transactionType)}</span>
                    </p>
                  </div>
                  <Link
                    href={`/admin/duyet-tin?id=${item.id}`}
                    className="shrink-0 rounded-full bg-[var(--navy-900)] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {LISTING_STATUS_LABELS[item.status] || "Duyệt"}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Newest Leads */}
        <section className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Yêu cầu tư vấn & lịch xem mới
            </h2>
            <Link
              href="/admin/khach-hang"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--navy-700)] hover:underline"
            >
              <span>Xem tất cả khách</span>
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--ink-600)]">
              Chưa có yêu cầu khách hàng nào.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {recentLeads.map((lead) => (
                <li key={lead.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 sm:flex-nowrap">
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
                    className="shrink-0 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)]"
                  >
                    Xử lý
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
