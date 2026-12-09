import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  const [settings, pendingCount, newLeadCount] = await Promise.all([
    getSiteSettings(),
    prisma.listing.count({
      where: { source: "OWNER_SUBMISSION", status: { in: ["PENDING", "NEEDS_INFO"] } },
    }),
    prisma.lead.count({ where: { status: "NEW" } }),
  ]);

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      brandName={settings.brandName}
      pendingCount={pendingCount}
      newLeadCount={newLeadCount}
    >
      {children}
    </AdminShell>
  );
}
