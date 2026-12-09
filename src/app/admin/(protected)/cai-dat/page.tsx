import { SettingsAdminForm } from "@/components/admin/SettingsAdminForm";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return <SettingsAdminForm initialSettings={settings} />;
}
