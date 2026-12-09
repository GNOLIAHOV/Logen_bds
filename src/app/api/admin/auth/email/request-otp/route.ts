import { NextResponse } from "next/server";
import { issueAdminOtpChallenge, normalizeEmail } from "@/lib/admin-otp";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { getSiteSettings } from "@/lib/site-settings";
import { adminEmailOtpRequestSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-email-otp:${auth.admin.id}:${ip}`, 8, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Yêu cầu gửi OTP quá nhiều lần. Vui lòng đợi ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminEmailOtpRequestSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Thông tin email mới chưa hợp lệ." },
      { status: 400 },
    );
  }

  if (!verifyPassword(parsed.data.currentPassword, auth.admin.passwordHash)) {
    return NextResponse.json({ error: "Mật khẩu hiện tại không đúng." }, { status: 400 });
  }

  const newEmail = normalizeEmail(parsed.data.newEmail);
  if (newEmail === normalizeEmail(auth.admin.email)) {
    return NextResponse.json(
      { error: "Email mới đang trùng với email quản trị hiện tại." },
      { status: 400 },
    );
  }

  const existing = await prisma.adminUser.findUnique({
    where: { email: newEmail },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Email này đã tồn tại trên tài khoản quản trị khác." },
      { status: 409 },
    );
  }

  const settings = await getSiteSettings();
  const issued = await issueAdminOtpChallenge({
    adminId: auth.admin.id,
    targetEmail: newEmail,
    purpose: "CHANGE_EMAIL",
    brandName: settings.brandName,
    req,
  });

  if (!issued.ok) {
    return NextResponse.json(
      {
        error: issued.error,
        ...(issued.retryAfterSec ? { retryAfterSec: issued.retryAfterSec } : {}),
      },
      { status: issued.status },
    );
  }

  return NextResponse.json(issued, { status: 200 });
}
