import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { PUBLIC_DETAIL_STATUSES, PUBLIC_LISTING_SELECT } from "@/lib/listing-select";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawSlugs = searchParams.get("slugs") || "";
  const slugs = rawSlugs
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 30);

  if (slugs.length === 0) {
    return NextResponse.json({ items: [] }, { status: 200 });
  }

  const rows = await prisma.listing.findMany({
    where: {
      slug: { in: slugs },
      status: { in: [...PUBLIC_DETAIL_STATUSES] },
    },
    select: {
      ...PUBLIC_LISTING_SELECT,
      project: {
        select: { slug: true, name: true },
      },
    },
  });

  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const ordered = slugs.map((s) => bySlug.get(s)).filter(Boolean);

  return NextResponse.json({ items: ordered }, { status: 200 });
}
