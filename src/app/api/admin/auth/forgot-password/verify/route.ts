import { NextResponse } from "next/server";
import {
  invalidateAllAdminOtps,
  normalizeEmail,
  verifyAndConsumeAdminOtp,
} from "@/lib/admin-otp";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/request-guard";
import { adminForgotPasswordVerifySchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
      { status: 403 },
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-forgot-verify:${ip}`, 12, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Thử xác minh quá nhiều lần. Vui lòng đợi ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminForgotPasswordVerifySchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Thông tin đặt lại mật khẩu chưa hợp lệ." },
      { status: 400 },
    );
  }

  const email = normalizeEmail(parsed.data.email);
  const emailLimit = checkRateLimit(`admin-forgot-verify-email:${email}`, 10, 10 * 60_000);
  if (!emailLimit.allowed) {
    return NextResponse.json(
      { error: `Thử xác minh quá nhiều lần. Vui lòng đợi ${emailLimit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const admin = await prisma.adminUser.findUnique({
    where: { email },
    select: { id: true, email: true },
  });
  if (!admin) {
    return NextResponse.json(
      { error: "Mã xác minh không hợp lệ hoặc đã hết hạn." },
      { status: 400 },
    );
  }

  const otpCheck = await verifyAndConsumeAdminOtp({
    adminId: admin.id,
    purpose: "RESET_PASSWORD",
    targetEmail: admin.email,
    otpCode: parsed.data.otpCode,
    challengeId: parsed.data.challengeId,
  });
  if (!otpCheck.ok) {
    return NextResponse.json(
      { error: "Mã xác minh không hợp lệ hoặc đã hết hạn." },
      { status: 400 },
    );
  }

  await prisma.adminUser.update({
    where: { id: admin.id },
    data: {
      passwordHash: hashPassword(parsed.data.newPassword),
      sessionVersion: { increment: 1 },
    },
  });

  await invalidateAllAdminOtps(admin.id);

  return NextResponse.json(
    {
      ok: true,
      message: "Đã đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.",
    },
    { status: 200 },
  );
}
