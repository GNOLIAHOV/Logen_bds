import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateCode, slugifyVi } from "@/lib/format";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { adminProjectSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const items = await prisma.project.findMany({
    include: { _count: { select: { listings: true, leads: true } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ items }, { status: 200 });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const bodyResult = await readJsonBodyWithLimit(req, 256 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminProjectSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin dự án chưa hợp lệ.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const code = d.code?.trim() || generateCode("LG-DA");
  const slugBase = slugifyVi(d.slug || d.name) || "du-an";
  const existsSlug = await prisma.project.findUnique({ where: { slug: slugBase } });
  const slug = existsSlug ? `${slugBase}-${Date.now().toString(36).slice(-4)}` : slugBase;

  const created = await prisma.project.create({
    data: {
      slug,
      code,
      name: d.name,
      status: d.status,
      region: d.region,
      district: d.district,
      address: d.address,
      propertyType: d.propertyType,
      priceFromMillion: d.priceFromMillion ?? null,
      priceLabel: d.priceLabel,
      areaScale: d.areaScale,
      legalStatus: d.legalStatus,
      handoverTime: d.handoverTime,
      summary: d.summary,
      description: d.description,
      highlightsJson: JSON.stringify(d.highlights),
      amenitiesJson: JSON.stringify(d.amenities),
      commuteTimesJson: JSON.stringify(d.commuteTimes),
      mapQuery: d.mapQuery,
      latitude: d.latitude ?? null,
      longitude: d.longitude ?? null,
      floorplansJson: JSON.stringify(d.floorplans),
      timelineJson: JSON.stringify(d.timeline),
      imagesJson: JSON.stringify(d.images),
      featured: d.featured,
      sortOrder: d.sortOrder,
    },
  });

  try {
    safeRevalidateTag(CACHE_TAGS.PROJECTS);
    revalidatePath("/");
    revalidatePath("/gioi-thieu");
    revalidatePath("/du-an");
    revalidatePath("/san-pham");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin");
    revalidatePath("/admin/du-an");
  } catch {
    // No-op
  }

  return NextResponse.json({ item: created }, { status: 201 });
}
