import { NextResponse } from "next/server";
import { clearSessionCookie, requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isSameOriginRequest } from "@/lib/request-guard";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
      { status: 403 },
    );
  }

  const auth = await requireAdminApi(req);
  if ("admin" in auth) {
    await prisma.adminUser
      .update({
        where: { id: auth.admin.id },
        data: { sessionVersion: { increment: 1 } },
      })
      .catch(() => {});
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  clearSessionCookie(res);
  return res;
}
