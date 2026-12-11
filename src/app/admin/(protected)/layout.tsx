import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";
import { getCachedAdminBadgeCounts } from "@/lib/public-cache";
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

  const [settings, badges] = await Promise.all([
    getSiteSettings(),
    getCachedAdminBadgeCounts(),
  ]);

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      brandName={settings.brandName}
      pendingCount={badges.pendingCount}
      newLeadCount={badges.newLeadCount}
    >
      {children}
    </AdminShell>
  );
}
