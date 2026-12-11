import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugifyVi } from "@/lib/format";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { adminArticleSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const items = await prisma.article.findMany({
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json({ items }, { status: 200 });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const bodyResult = await readJsonBodyWithLimit(req, 256 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminArticleSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin bài viết chưa hợp lệ.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const slugBase = slugifyVi(d.slug || d.title) || "bai-viet";
  const existsSlug = await prisma.article.findUnique({ where: { slug: slugBase } });
  const slug = existsSlug ? `${slugBase}-${Date.now().toString(36).slice(-4)}` : slugBase;

  const created = await prisma.article.create({
    data: {
      slug,
      title: d.title,
      category: d.category,
      excerpt: d.excerpt,
      content: d.content,
      coverImage: d.coverImage,
      readingMinutes: d.readingMinutes,
      featured: d.featured,
      status: d.status,
      publishedAt: d.status === "PUBLISHED" ? new Date() : null,
    },
  });

  try {
    safeRevalidateTag(CACHE_TAGS.ARTICLES);
    revalidatePath("/");
    revalidatePath("/tin-tuc");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/tin-tuc");
  } catch {
    // No-op
  }

  return NextResponse.json({ item: created }, { status: 201 });
}
