import { NextResponse } from "next/server";
import {
  buildNotFoundMarkdown,
  buildPageMarkdownForPath,
} from "@/lib/agent-markdown";
import {
  getCachedPublicArticles,
  getCachedPublicListings,
  getCachedPublicProjects,
} from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";
import { getPublicBaseUrl } from "@/lib/structured-data";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawPath = searchParams.get("path")?.trim() || "/";
  const normalizedPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;

  const [settings, projects, listings, articles] = await Promise.all([
    getSiteSettings(),
    getCachedPublicProjects(),
    getCachedPublicListings(),
    getCachedPublicArticles(),
  ]);

  const baseUrl = getPublicBaseUrl();
  const markdown = buildPageMarkdownForPath(normalizedPath, {
    baseUrl,
    settings,
    projects,
    listings,
    articles,
  });

  if (!markdown) {
    return new NextResponse(buildNotFoundMarkdown(normalizedPath, baseUrl), {
      status: 404,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
