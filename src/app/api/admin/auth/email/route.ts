import { NextResponse } from "next/server";
import {
  invalidateAllAdminOtps,
  normalizeEmail,
  verifyAndConsumeAdminOtp,
} from "@/lib/admin-otp";
import {
  attachSessionCookie,
  createAdminSessionCookieValue,
  requireAdminApi,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { adminEmailChangeSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-email-verify:${auth.admin.id}:${ip}`, 15, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Thử xác minh quá nhiều lần. Vui lòng đợi ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminEmailChangeSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Thông tin cập nhật email chưa hợp lệ." },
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
  if (existing && existing.id !== auth.admin.id) {
    return NextResponse.json(
      { error: "Email này đã tồn tại trên tài khoản quản trị khác." },
      { status: 409 },
    );
  }

  const otpCheck = await verifyAndConsumeAdminOtp({
    adminId: auth.admin.id,
    purpose: "CHANGE_EMAIL",
    targetEmail: newEmail,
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

  const updated = await prisma.adminUser.update({
    where: { id: auth.admin.id },
    data: {
      email: newEmail,
      sessionVersion: { increment: 1 },
    },
  });

  await invalidateAllAdminOtps(auth.admin.id);

  const newToken = await createAdminSessionCookieValue(updated);
  const res = NextResponse.json({ ok: true, email: updated.email }, { status: 200 });
  attachSessionCookie(res, newToken);
  return res;
}
