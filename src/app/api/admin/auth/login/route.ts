import { NextResponse } from "next/server";
import { normalizeEmail } from "@/lib/admin-otp";
import { prisma } from "@/lib/db";
import { attachSessionCookie, createAdminSessionCookieValue } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/request-guard";
import { adminLoginSchema } from "@/lib/validation";

const DUMMY_PASSWORD_HASH = `00000000000000000000000000000000:${"0".repeat(128)}`;

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
      { status: 403 },
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-login:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Thử đăng nhập quá nhiều lần. Vui lòng đợi ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminLoginSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Email hoặc mật khẩu chưa đúng định dạng." }, { status: 400 });
  }

  const email = normalizeEmail(parsed.data.email);
  const emailLimit = checkRateLimit(`admin-login-email:${email}`, 10, 10 * 60_000);
  if (!emailLimit.allowed) {
    return NextResponse.json(
      { error: `Thử đăng nhập quá nhiều lần. Vui lòng đợi ${emailLimit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const admin = await prisma.adminUser.findUnique({
    where: { email },
  });
  const passwordValid = verifyPassword(
    parsed.data.password,
    admin?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );
  if (!admin || !passwordValid) {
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
