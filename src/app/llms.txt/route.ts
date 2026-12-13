import { NextResponse } from "next/server";
import { buildLlmsTxt } from "@/lib/agent-markdown";
import {
  getCachedPublicArticles,
  getCachedPublicListings,
  getCachedPublicProjects,
} from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";
import { getPublicBaseUrl } from "@/lib/structured-data";

export const revalidate = 60;

export async function GET() {
  const [settings, projects, listings, articles] = await Promise.all([
    getSiteSettings(),
    getCachedPublicProjects(),
    getCachedPublicListings(),
    getCachedPublicArticles(),
  ]);

  const body = buildLlmsTxt({
    baseUrl: getPublicBaseUrl(),
    settings,
    projects,
    listings,
    articles,
  });

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
