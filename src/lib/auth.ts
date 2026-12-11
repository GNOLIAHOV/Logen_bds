import { cache } from "react";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { AdminUser } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isSameOriginRequest } from "@/lib/request-guard";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session-token";

async function getAdminSessionFromToken(token: string | undefined): Promise<AdminUser | null> {
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const admin = await prisma.adminUser.findUnique({
    where: { id: payload.sub },
  });
  if (!admin) return null;
  if (admin.sessionVersion !== payload.v) return null;
  return admin;
}

export const getAdminSession = cache(async (): Promise<AdminUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return getAdminSessionFromToken(token);
});

export async function requireAdminApi(req?: Request): Promise<
  { admin: AdminUser } | { errorResponse: NextResponse }
> {
  if (req && !isSameOriginRequest(req)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
        { status: 403 },
      ),
    };
  }

  let token: string | undefined;
  if (req) {
    const cookieHeader = req.headers.get("cookie") || "";
    const match = cookieHeader
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith(`${SESSION_COOKIE_NAME}=`));
    if (match) {
      try {
        token = decodeURIComponent(match.slice(SESSION_COOKIE_NAME.length + 1));
      } catch {
        token = undefined;
      }
    }
  } else {
    const store = await cookies();
    token = store.get(SESSION_COOKIE_NAME)?.value;
  }

  const admin = await getAdminSessionFromToken(token);
  if (!admin) {
    return {
      errorResponse: NextResponse.json(
        { error: "Phiên đăng nhập quản trị không hợp lệ hoặc đã hết hạn." },
        { status: 401 },
      ),
    };
  }
  return { admin };
}

export async function createAdminSessionCookieValue(admin: {
  id: string;
  email: string;
  sessionVersion: number;
}): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  return signSessionToken({
    sub: admin.id,
    email: admin.email,
    v: admin.sessionVersion,
    exp,
  });
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
