import { NextResponse, type NextRequest } from "next/server";
import { prefersMarkdown } from "@/lib/agent-markdown";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session-token";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") {
      // Never redirect here from Edge middleware: DB sessionVersion verification
      // happens on the server in /admin/login/page.tsx to prevent redirect loops
      // when a stale cookie exists after password rotation or DB reset.
      return NextResponse.next();
    }

    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    const payload = token ? await verifySessionToken(token) : null;
    if (!payload) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  const method = req.method.toUpperCase();
  if ((method === "GET" || method === "HEAD") && prefersMarkdown(req.headers.get("accept"))) {
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = "/api/agent/markdown";
    rewriteUrl.search = `?path=${encodeURIComponent(pathname)}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  const res = NextResponse.next();
  if (pathname === "/") {
    res.headers.append("Vary", "Accept");
  }
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|images/|icon\\.svg|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt|api/).*)",
  ],
};
