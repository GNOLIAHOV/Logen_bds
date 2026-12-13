import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { PUBLIC_DETAIL_STATUSES } from "@/lib/listing-select";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const now = new Date();

  const staticRoutes = [
    "",
    "/gioi-thieu",
    "/du-an",
    "/san-pham",
    "/so-sanh",
    "/dang-tin",
    "/tra-cuu-tin",
    "/dich-vu",
    "/tin-tuc",
    "/lien-he",
    "/chinh-sach-bao-mat",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
  }));

  try {
    const [projects, listings, articles] = await Promise.all([
      prisma.project.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.listing.findMany({
        where: { status: { in: [...PUBLIC_DETAIL_STATUSES] } },
        select: { slug: true, updatedAt: true },
      }),
      prisma.article.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    return [
      ...staticRoutes,
      ...projects.map((p) => ({
        url: `${baseUrl}/du-an/${p.slug}`,
        lastModified: p.updatedAt,
      })),
      ...listings.map((l) => ({
        url: `${baseUrl}/san-pham/${l.slug}`,
        lastModified: l.updatedAt,
      })),
      ...articles.map((a) => ({
        url: `${baseUrl}/tin-tuc/${a.slug}`,
        lastModified: a.updatedAt,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
