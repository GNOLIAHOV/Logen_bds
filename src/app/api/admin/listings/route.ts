import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateCode, slugifyVi } from "@/lib/format";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { adminListingSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status")?.trim();
  const source = searchParams.get("source")?.trim();
  const q = searchParams.get("q")?.trim();

  const items = await prisma.listing.findMany({
    where: {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(source && source !== "ALL" ? { source } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { code: { contains: q, mode: "insensitive" } },
              { submissionCode: { contains: q, mode: "insensitive" } },
              { district: { contains: q, mode: "insensitive" } },
              { ownerPhone: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      project: { select: { id: true, name: true, slug: true } },
    },
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json({ items }, { status: 200 });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const bodyResult = await readJsonBodyWithLimit(req, 256 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminListingSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin sản phẩm chưa hợp lệ.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const code = generateCode(d.transactionType === "BUY" ? "LG-MB" : "LG-CT");
  const slugBase = slugifyVi(d.slug || d.title) || "bat-dong-san";
  const slug = `${slugBase}-${Date.now().toString(36).slice(-4)}`;

  const created = await prisma.listing.create({
    data: {
      slug,
      code,
      title: d.title,
      transactionType: d.transactionType,
      propertyType: d.propertyType,
      region: d.region,
      district: d.district,
      address: d.address,
      priceMillion: d.priceMillion ?? null,
      areaSqm: d.areaSqm,
      bedrooms: d.bedrooms ?? null,
      bathrooms: d.bathrooms ?? null,
      orientation: d.orientation,
      legalStatus: d.legalStatus,
      description: d.description,
      imagesJson: JSON.stringify(d.images),
      privateDocImagesJson: JSON.stringify(d.privateDocImages),
      status: d.status,
      source: "ADMIN",
      ownerName: d.ownerName,
      ownerPhone: d.ownerPhone,
      ownerEmail: d.ownerEmail,
      moderationNote: d.moderationNote,
      featured: d.featured,
      projectId: d.projectId || null,
      publishedAt: d.status === "PUBLISHED" ? new Date() : null,
    },
    include: {
      project: { select: { slug: true } },
    },
  });

  try {
    safeRevalidateTag(CACHE_TAGS.LISTINGS);
    safeRevalidateTag(CACHE_TAGS.ADMIN_BADGES);
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/du-an");
    if (created.project?.slug) {
      revalidatePath(`/du-an/${created.project.slug}`);
    }
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin");
    revalidatePath("/admin/san-pham");
  } catch {
    // No-op in unit test context
  }

  return NextResponse.json({ item: created }, { status: 201 });
}
