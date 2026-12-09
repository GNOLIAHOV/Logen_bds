import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugifyVi } from "@/lib/format";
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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = adminArticleSchema.safeParse(body);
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
    revalidatePath("/");
    revalidatePath("/tin-tuc");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/tin-tuc");
  } catch {
    // No-op
  }

  return NextResponse.json({ item: created }, { status: 201 });
}
