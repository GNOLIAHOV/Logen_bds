import { NextResponse } from "next/server";
import { normalizeEmail } from "@/lib/admin-otp";
import { prisma } from "@/lib/db";
import { attachSessionCookie, createAdminSessionCookieValue } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-login:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Thử đăng nhập quá nhiều lần. Vui lòng đợi ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu đăng nhập không hợp lệ." }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Email hoặc mật khẩu chưa đúng định dạng." }, { status: 400 });
  }

  const email = normalizeEmail(parsed.data.email);
  const admin = await prisma.adminUser.findUnique({
    where: { email },
  });
  if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) {
    return NextResponse.json({ error: "Email hoặc mật khẩu không chính xác." }, { status: 401 });
  }

  const token = await createAdminSessionCookieValue(admin);
  const res = NextResponse.json(
    { admin: { id: admin.id, email: admin.email, name: admin.name } },
    { status: 200 },
  );
  attachSessionCookie(res, token);
  return res;
}
