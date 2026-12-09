import { SettingsAdminForm } from "@/components/admin/SettingsAdminForm";
import { getAdminSession } from "@/lib/auth";
import { getEmailTransportSummary } from "@/lib/mailer";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [admin, settings, sp] = await Promise.all([
    getAdminSession(),
    getSiteSettings(),
    searchParams,
  ]);
  const emailTransport = getEmailTransportSummary();
  const initialTab = sp.tab === "tai-khoan" ? "security" : "site";

  return (
    <SettingsAdminForm
      initialSettings={settings}
      adminEmail={admin?.email || ""}
      emailTransport={emailTransport}
      initialTab={initialTab}
    />
  );
}
