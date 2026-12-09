import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  createAdminSessionCookieValue,
  requireAdminApi,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { adminPasswordChangeSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = adminPasswordChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Mật khẩu mới phải có ít nhất 8 ký tự." },
      { status: 400 },
    );
  }

  if (!verifyPassword(parsed.data.currentPassword, auth.admin.passwordHash)) {
    return NextResponse.json({ error: "Mật khẩu hiện tại không đúng." }, { status: 400 });
  }

  const updated = await prisma.adminUser.update({
    where: { id: auth.admin.id },
    data: {
      passwordHash: hashPassword(parsed.data.newPassword),
      sessionVersion: { increment: 1 },
    },
  });

  const newToken = await createAdminSessionCookieValue(updated);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  attachSessionCookie(res, newToken);
  return res;
}
