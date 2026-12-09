import { ModerationWorkbench } from "@/components/admin/ModerationWorkbench";
import { prisma } from "@/lib/db";
import { signSubmissionToken } from "@/lib/moderation";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function AdminModerationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const selectedId = typeof sp.id === "string" ? sp.id : undefined;

  const [items, settings] = await Promise.all([
    prisma.listing.findMany({
      where: { source: "OWNER_SUBMISSION" },
      include: { project: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    getSiteSettings(),
  ]);

  const serialized = items.map((i) => ({
    ...i,
    createdAt: i.createdAt.toISOString(),
    customerNotifiedAt: i.customerNotifiedAt ? i.customerNotifiedAt.toISOString() : null,
    trackingToken:
      i.submissionCode && i.ownerPhone
        ? signSubmissionToken(i.submissionCode, i.ownerPhone)
        : "",
  }));

  return (
    <ModerationWorkbench
      initialItems={serialized}
      brandName={settings.brandName}
      hotline={settings.hotline}
      initialSelectedId={selectedId}
    />
  );
}
