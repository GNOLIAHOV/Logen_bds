import { ProjectAdminManager } from "@/components/admin/ProjectAdminManager";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const [items, settings] = await Promise.all([
    prisma.project.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    getSiteSettings(),
  ]);

  return <ProjectAdminManager initialItems={items} regions={settings.regions} />;
}
