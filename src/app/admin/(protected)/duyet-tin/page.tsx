import { ModerationWorkbench } from "@/components/admin/ModerationWorkbench";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function AdminModerationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const selectedId = typeof sp.id === "string" ? sp.id : undefined;

  const [items, projects, settings] = await Promise.all([
    prisma.listing.findMany({
      where: { source: "OWNER_SUBMISSION" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.findMany({
      select: { id: true, name: true },
      orderBy: { sortOrder: "asc" },
    }),
    getSiteSettings(),
  ]);

  const serialized = items.map((i) => ({
    ...i,
    createdAt: i.createdAt.toISOString(),
  }));

  return (
    <ModerationWorkbench
      initialItems={serialized}
      projects={projects}
      regions={settings.regions}
      initialSelectedId={selectedId}
    />
  );
}
