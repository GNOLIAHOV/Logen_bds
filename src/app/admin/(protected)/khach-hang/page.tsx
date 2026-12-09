import { LeadAdminManager } from "@/components/admin/LeadAdminManager";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const items = await prisma.lead.findMany({
    include: {
      project: { select: { id: true, name: true, slug: true } },
      listing: { select: { id: true, title: true, slug: true, code: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const serialized = items.map((l) => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
  }));

  return <LeadAdminManager initialItems={serialized} />;
}
