import { ListingAdminManager } from "@/components/admin/ListingAdminManager";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function AdminListingsPage() {
  const [items, projects, settings] = await Promise.all([
    prisma.listing.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.project.findMany({ select: { id: true, name: true }, orderBy: { sortOrder: "asc" } }),
    getSiteSettings(),
  ]);

  const serialized = items.map((i) => ({
    ...i,
    createdAt: i.createdAt.toISOString(),
    customerNotifiedAt: i.customerNotifiedAt ? i.customerNotifiedAt.toISOString() : null,
  }));

  return (
    <ListingAdminManager
      initialItems={serialized}
      projects={projects}
      regions={settings.regions}
    />
  );
}
