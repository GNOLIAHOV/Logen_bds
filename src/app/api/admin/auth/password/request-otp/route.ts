import { NextResponse } from "next/server";
import { issueAdminOtpChallenge, normalizeEmail } from "@/lib/admin-otp";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { getSiteSettings } from "@/lib/site-settings";
import { adminPasswordOtpRequestSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-pw-otp:${auth.admin.id}:${ip}`, 8, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Yêu cầu gửi OTP quá nhiều lần. Vui lòng đợi ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminPasswordOtpRequestSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Vui lòng nhập email và mật khẩu hiện tại." },
      { status: 400 },
    );
  }

  const normalizedEmail = normalizeEmail(parsed.data.email);
  const found = await prisma.adminUser.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, email: true },
  });

  if (!found) {
    return NextResponse.json(
      {
        error: "Email này không tồn tại trong hệ thống quản trị.",
        emailExists: false,
      },
      { status: 404 },
    );
  }

  if (found.id !== auth.admin.id) {
    return NextResponse.json(
      {
        error: "Email không khớp với tài khoản quản trị đang đăng nhập.",
        emailExists: false,
      },
      { status: 403 },
    );
  }

  if (!verifyPassword(parsed.data.currentPassword, auth.admin.passwordHash)) {
    return NextResponse.json(
      {
        error: "Mật khẩu hiện tại không đúng.",
        emailExists: true,
      },
      { status: 400 },
    );
  }

  const settings = await getSiteSettings();
  const issued = await issueAdminOtpChallenge({
    adminId: auth.admin.id,
    targetEmail: found.email,
    purpose: "CHANGE_PASSWORD",
    brandName: settings.brandName,
    req,
  });

  if (!issued.ok) {
    return NextResponse.json(
      {
        error: issued.error,
        emailExists: true,
        ...(issued.retryAfterSec ? { retryAfterSec: issued.retryAfterSec } : {}),
      },
      { status: issued.status },
    );
  }

  return NextResponse.json(
    {
      ...issued,
      emailExists: true,
    },
    { status: 200 },
  );
}
