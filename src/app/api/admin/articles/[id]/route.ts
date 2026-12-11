import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { adminArticleSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  const bodyResult = await readJsonBodyWithLimit(req, 256 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminArticleSchema.partial().safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu cập nhật chưa hợp lệ.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const nextPublishedAt =
    d.status === "PUBLISHED" && !existing.publishedAt ? new Date() : existing.publishedAt;

  const updated = await prisma.article.update({
    where: { id },
    data: {
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.category !== undefined ? { category: d.category } : {}),
      ...(d.excerpt !== undefined ? { excerpt: d.excerpt } : {}),
      ...(d.content !== undefined ? { content: d.content } : {}),
      ...(d.coverImage !== undefined ? { coverImage: d.coverImage } : {}),
      ...(d.readingMinutes !== undefined ? { readingMinutes: d.readingMinutes } : {}),
      ...(d.featured !== undefined ? { featured: d.featured } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      publishedAt: nextPublishedAt,
    },
  });

  try {
    safeRevalidateTag(CACHE_TAGS.ARTICLES);
    revalidatePath("/");
    revalidatePath("/tin-tuc");
    revalidatePath(`/tin-tuc/${updated.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/tin-tuc");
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
  const existing = await prisma.article.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  await prisma.article.delete({ where: { id } });
  try {
    safeRevalidateTag(CACHE_TAGS.ARTICLES);
    revalidatePath("/");
    revalidatePath("/tin-tuc");
    revalidatePath(`/tin-tuc/${existing.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/tin-tuc");
  } catch {
    // No-op
  }
  return NextResponse.json({ ok: true }, { status: 200 });
}
