import { NextResponse } from "next/server";
import {
  invalidateAllAdminOtps,
  normalizeEmail,
  verifyAndConsumeAdminOtp,
} from "@/lib/admin-otp";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { adminForgotPasswordVerifySchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-forgot-verify:${ip}`, 12, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Thử xác minh quá nhiều lần. Vui lòng đợi ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = adminForgotPasswordVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Thông tin đặt lại mật khẩu chưa hợp lệ." },
      { status: 400 },
    );
  }

  const email = normalizeEmail(parsed.data.email);
  const admin = await prisma.adminUser.findUnique({
    where: { email },
    select: { id: true, email: true },
  });
  if (!admin) {
    return NextResponse.json(
      { error: "Email này không tồn tại trong hệ thống quản trị." },
      { status: 404 },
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
      {
        error: otpCheck.error,
        ...(otpCheck.remainingAttempts !== undefined
          ? { remainingAttempts: otpCheck.remainingAttempts }
          : {}),
      },
      { status: otpCheck.status },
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
