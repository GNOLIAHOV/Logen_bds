import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { adminListingPatchSchema } from "@/lib/validation";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const item = await prisma.listing.findUnique({
    where: { id },
    include: { project: { select: { id: true, name: true, slug: true } } },
  });
  if (!item) {
    return NextResponse.json({ error: "Không tìm thấy tin đăng." }, { status: 404 });
  }
  return NextResponse.json({ item }, { status: 200 });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.listing.findUnique({
    where: { id },
    include: { project: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy tin đăng." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = adminListingPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu cập nhật chưa hợp lệ.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const nextPublishedAt =
    d.status === "PUBLISHED" && !existing.publishedAt ? new Date() : existing.publishedAt;

  const updated = await prisma.listing.update({
    where: { id },
    data: {
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.transactionType !== undefined ? { transactionType: d.transactionType } : {}),
      ...(d.propertyType !== undefined ? { propertyType: d.propertyType } : {}),
      ...(d.region !== undefined ? { region: d.region } : {}),
      ...(d.district !== undefined ? { district: d.district } : {}),
      ...(d.address !== undefined ? { address: d.address } : {}),
      ...(d.priceMillion !== undefined ? { priceMillion: d.priceMillion } : {}),
      ...(d.areaSqm !== undefined ? { areaSqm: d.areaSqm } : {}),
      ...(d.bedrooms !== undefined ? { bedrooms: d.bedrooms } : {}),
      ...(d.bathrooms !== undefined ? { bathrooms: d.bathrooms } : {}),
      ...(d.orientation !== undefined ? { orientation: d.orientation } : {}),
      ...(d.legalStatus !== undefined ? { legalStatus: d.legalStatus } : {}),
      ...(d.description !== undefined ? { description: d.description } : {}),
      ...(d.images !== undefined ? { imagesJson: JSON.stringify(d.images) } : {}),
      ...(d.privateDocImages !== undefined
        ? { privateDocImagesJson: JSON.stringify(d.privateDocImages) }
        : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      ...(d.ownerName !== undefined ? { ownerName: d.ownerName } : {}),
      ...(d.ownerPhone !== undefined ? { ownerPhone: d.ownerPhone } : {}),
      ...(d.ownerEmail !== undefined ? { ownerEmail: d.ownerEmail } : {}),
      ...(d.moderationNote !== undefined ? { moderationNote: d.moderationNote } : {}),
      ...(d.featured !== undefined ? { featured: d.featured } : {}),
      ...(d.projectId !== undefined ? { projectId: d.projectId || null } : {}),
      publishedAt: nextPublishedAt,
    },
    include: {
      project: { select: { slug: true } },
    },
  });

  try {
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath(`/san-pham/${updated.slug}`);
    revalidatePath("/du-an");
    if (existing.project?.slug) {
      revalidatePath(`/du-an/${existing.project.slug}`);
    }
    if (updated.project?.slug && updated.project.slug !== existing.project?.slug) {
      revalidatePath(`/du-an/${updated.project.slug}`);
    }
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin");
    revalidatePath("/admin/duyet-tin");
    revalidatePath("/admin/san-pham");
  } catch {
    // No-op in unit tests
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
  const existing = await prisma.listing.findUnique({
    where: { id },
    include: { project: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy tin đăng." }, { status: 404 });
  }

  await prisma.listing.delete({ where: { id } });
  try {
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath(`/san-pham/${existing.slug}`);
    revalidatePath("/du-an");
    if (existing.project?.slug) {
      revalidatePath(`/du-an/${existing.project.slug}`);
    }
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin");
    revalidatePath("/admin/duyet-tin");
    revalidatePath("/admin/san-pham");
  } catch {
    // No-op
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
