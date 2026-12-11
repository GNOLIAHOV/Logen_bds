import { revalidateTag, unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { PUBLIC_LISTING_SELECT } from "@/lib/listing-select";

export const CACHE_TAGS = {
  SETTINGS: "site-settings",
  PROJECTS: "projects",
  LISTINGS: "listings",
  ARTICLES: "articles",
  ADMIN_BADGES: "admin-badges",
} as const;

const PROJECT_SUMMARY_SELECT = {
  id: true,
  slug: true,
  code: true,
  name: true,
  status: true,
  region: true,
  district: true,
  address: true,
  propertyType: true,
  priceFromMillion: true,
  priceLabel: true,
  areaScale: true,
  legalStatus: true,
  handoverTime: true,
  summary: true,
  featured: true,
  sortOrder: true,
  imagesJson: true,
} as const;

/**
 * Revalidates a Next.js cache tag safely outside request contexts (e.g. unit tests).
 */
export function safeRevalidateTag(tag: string): void {
  try {
    revalidateTag(tag);
  } catch {
    // Ignore outside Next.js request store
  }
}

/**
 * Runs a data loader through Next.js unstable_cache with fallback for Vitest or non-Next runtimes.
 */
export async function runCached<T>(
  keyParts: string[],
  tags: string[],
  fn: () => Promise<T>,
  revalidateSeconds = 60,
): Promise<T> {
  if (process.env.VITEST) {
    return fn();
  }
  try {
    const cachedFn = unstable_cache(fn, keyParts, {
      tags,
      revalidate: revalidateSeconds,
    });
    return await cachedFn();
  } catch {
    return fn();
  }
}

/**
 * Returns all public projects ordered by manual sortOrder and creation date, cached by tag.
 */
export async function getCachedPublicProjects() {
  return runCached(["public-projects-all"], [CACHE_TAGS.PROJECTS], () =>
    prisma.project.findMany({
      select: PROJECT_SUMMARY_SELECT,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  );
}

/**
 * Returns featured public projects ordered by featured flag and sortOrder, cached by tag.
 */
export async function getCachedFeaturedProjects(take = 4) {
  return runCached(
    ["public-projects-featured", String(take)],
    [CACHE_TAGS.PROJECTS],
    () =>
      prisma.project.findMany({
        select: PROJECT_SUMMARY_SELECT,
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
        take,
      }),
  );
}

/**
 * Returns published listings with strict public projection and ISO timestamp strings, cached by tag.
 */
export async function getCachedPublicListings() {
  return runCached(["public-listings-published"], [CACHE_TAGS.LISTINGS], async () => {
    const rows = await prisma.listing.findMany({
      where: { status: "PUBLISHED" },
      select: PUBLIC_LISTING_SELECT,
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    });
    return rows.map((row) => ({
      ...row,
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    }));
  });
}

/**
 * Returns published news articles with ISO timestamp strings, cached by tag.
 */
export async function getCachedPublicArticles() {
  return runCached(["public-articles-published"], [CACHE_TAGS.ARTICLES], async () => {
    const rows = await prisma.article.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    });
    return rows.map((article) => ({
      id: article.id,
      slug: article.slug,
      title: article.title,
      category: article.category,
      excerpt: article.excerpt,
      content: article.content,
      coverImage: article.coverImage,
      readingMinutes: article.readingMinutes,
      featured: article.featured,
      status: article.status,
      publishedAtIso: (article.publishedAt || article.createdAt).toISOString(),
    }));
  });
}

/**
 * Returns pending submission and unread lead counts for the admin shell, cached by tag.
 */
export async function getCachedAdminBadgeCounts() {
  return runCached(
    ["admin-sidebar-badges"],
    [CACHE_TAGS.ADMIN_BADGES],
    async () => {
      const [pendingCount, newLeadCount] = await Promise.all([
        prisma.listing.count({
          where: { source: "OWNER_SUBMISSION", status: { in: ["PENDING", "NEEDS_INFO"] } },
        }),
        prisma.lead.count({ where: { status: "NEW" } }),
      ]);
      return { pendingCount, newLeadCount };
    },
    30,
  );
}
