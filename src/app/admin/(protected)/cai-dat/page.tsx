import { SettingsAdminForm } from "@/components/admin/SettingsAdminForm";
import { getAdminSession } from "@/lib/auth";
import { getEmailTransportSummary } from "@/lib/mailer";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [admin, settings] = await Promise.all([getAdminSession(), getSiteSettings()]);
  const emailTransport = getEmailTransportSummary();

  return (
    <SettingsAdminForm
      initialSettings={settings}
      adminEmail={admin?.email || ""}
      emailTransport={emailTransport}
    />
  );
}
