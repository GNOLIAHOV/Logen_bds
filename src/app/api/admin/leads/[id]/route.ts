import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";

const leadPatchSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "SCHEDULED", "DONE", "CLOSED"]).optional(),
  adminNote: z.string().trim().max(2000).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = leadPatchSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Trạng thái hoặc ghi chú chưa hợp lệ." }, { status: 400 });
  }

  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy yêu cầu khách hàng." }, { status: 404 });
  }

  const updated = await prisma.lead.update({
    where: { id },
    data: {
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.adminNote !== undefined ? { adminNote: parsed.data.adminNote } : {}),
    },
    include: {
      project: { select: { id: true, name: true, slug: true } },
      listing: { select: { id: true, title: true, slug: true, code: true } },
    },
  });

  try {
    safeRevalidateTag(CACHE_TAGS.ADMIN_BADGES);
    revalidatePath("/admin");
    revalidatePath("/admin/khach-hang");
  } catch {
    // No-op outside Next request context
  }

  return NextResponse.json({ item: updated }, { status: 200 });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.lead.findUnique({ where: { id }, select: { id: true } });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy yêu cầu khách hàng." }, { status: 404 });
  }

  await prisma.lead.delete({ where: { id } });
  try {
    safeRevalidateTag(CACHE_TAGS.ADMIN_BADGES);
    revalidatePath("/admin");
    revalidatePath("/admin/khach-hang");
  } catch {
    // No-op outside Next request context
  }
  return NextResponse.json({ ok: true }, { status: 200 });
}
