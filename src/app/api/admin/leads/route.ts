import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status")?.trim();
  const type = searchParams.get("type")?.trim();

  const items = await prisma.lead.findMany({
    where: {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(type && type !== "ALL" ? { type } : {}),
    },
    include: {
      project: { select: { id: true, name: true, slug: true } },
      listing: { select: { id: true, title: true, slug: true, code: true } },
    },
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json({ items }, { status: 200 });
}
