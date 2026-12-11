import { NextResponse } from "next/server";
import { issueAdminOtpChallenge, maskEmail, normalizeEmail } from "@/lib/admin-otp";
import { prisma } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/request-guard";
import { getSiteSettings } from "@/lib/site-settings";
import { adminForgotPasswordRequestSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
      { status: 403 },
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-forgot-otp:${ip}`, 6, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Yêu cầu khôi phục quá nhiều lần. Vui lòng đợi ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminForgotPasswordRequestSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Email không hợp lệ." },
      { status: 400 },
    );
  }

  const email = normalizeEmail(parsed.data.email);
  const emailLimit = checkRateLimit(`admin-forgot-email:${email}`, 5, 15 * 60_000);
  if (!emailLimit.allowed) {
    return NextResponse.json(
      { error: `Yêu cầu khôi phục quá nhiều lần. Vui lòng đợi ${emailLimit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const admin = await prisma.adminUser.findUnique({
    where: { email },
    select: { id: true, email: true },
  });

  const neutralMessage =
    "Nếu email này có trong hệ thống quản trị, mã xác minh 6 số đã được gửi tới hộp thư của bạn.";

  if (!admin) {
    return NextResponse.json(
      {
        ok: true,
        challengeId: "",
        maskedEmail: maskEmail(email),
        targetEmail: email,
        expiresInSec: 300,
        resendCooldownSec: 60,
        message: neutralMessage,
      },
      { status: 200 },
    );
  }

  const settings = await getSiteSettings();
  const issued = await issueAdminOtpChallenge({
    adminId: admin.id,
    targetEmail: admin.email,
    purpose: "RESET_PASSWORD",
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

  return NextResponse.json(
    {
      ...issued,
      message: neutralMessage,
    },
    { status: 200 },
  );
}
