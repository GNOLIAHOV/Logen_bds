import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { adminProjectSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy dự án." }, { status: 404 });
  }

  const bodyResult = await readJsonBodyWithLimit(req, 256 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminProjectSchema.partial().safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin dự án chưa hợp lệ.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const updated = await prisma.project.update({
    where: { id },
    data: {
      ...(d.name !== undefined ? { name: d.name } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      ...(d.region !== undefined ? { region: d.region } : {}),
      ...(d.district !== undefined ? { district: d.district } : {}),
      ...(d.address !== undefined ? { address: d.address } : {}),
      ...(d.propertyType !== undefined ? { propertyType: d.propertyType } : {}),
      ...(d.priceFromMillion !== undefined ? { priceFromMillion: d.priceFromMillion } : {}),
      ...(d.priceLabel !== undefined ? { priceLabel: d.priceLabel } : {}),
      ...(d.areaScale !== undefined ? { areaScale: d.areaScale } : {}),
      ...(d.legalStatus !== undefined ? { legalStatus: d.legalStatus } : {}),
      ...(d.handoverTime !== undefined ? { handoverTime: d.handoverTime } : {}),
      ...(d.summary !== undefined ? { summary: d.summary } : {}),
      ...(d.description !== undefined ? { description: d.description } : {}),
      ...(d.highlights !== undefined ? { highlightsJson: JSON.stringify(d.highlights) } : {}),
      ...(d.amenities !== undefined ? { amenitiesJson: JSON.stringify(d.amenities) } : {}),
      ...(d.commuteTimes !== undefined ? { commuteTimesJson: JSON.stringify(d.commuteTimes) } : {}),
      ...(d.mapQuery !== undefined ? { mapQuery: d.mapQuery } : {}),
      ...(d.latitude !== undefined ? { latitude: d.latitude } : {}),
      ...(d.longitude !== undefined ? { longitude: d.longitude } : {}),
      ...(d.floorplans !== undefined ? { floorplansJson: JSON.stringify(d.floorplans) } : {}),
      ...(d.timeline !== undefined ? { timelineJson: JSON.stringify(d.timeline) } : {}),
      ...(d.images !== undefined ? { imagesJson: JSON.stringify(d.images) } : {}),
      ...(d.featured !== undefined ? { featured: d.featured } : {}),
      ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
    },
  });

  try {
    safeRevalidateTag(CACHE_TAGS.PROJECTS);
    revalidatePath("/");
    revalidatePath("/gioi-thieu");
    revalidatePath("/du-an");
    revalidatePath(`/du-an/${updated.slug}`);
    revalidatePath("/san-pham");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin");
    revalidatePath("/admin/du-an");
  } catch {
    // No-op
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
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy dự án." }, { status: 404 });
  }

  await prisma.project.delete({ where: { id } });
  try {
    safeRevalidateTag(CACHE_TAGS.PROJECTS);
    revalidatePath("/");
    revalidatePath("/gioi-thieu");
    revalidatePath("/du-an");
    revalidatePath(`/du-an/${existing.slug}`);
    revalidatePath("/san-pham");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin");
    revalidatePath("/admin/du-an");
  } catch {
    // No-op
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
