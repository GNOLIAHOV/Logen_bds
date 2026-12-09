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
import { hashPassword, verifyPassword } from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { adminPasswordChangeSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-pw-verify:${auth.admin.id}:${ip}`, 15, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Thử xác minh quá nhiều lần. Vui lòng đợi ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminPasswordChangeSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Thông tin đổi mật khẩu chưa hợp lệ." },
      { status: 400 },
    );
  }

  const normalizedInputEmail = normalizeEmail(parsed.data.email);
  const adminEmail = normalizeEmail(auth.admin.email);
  if (normalizedInputEmail !== adminEmail) {
    return NextResponse.json(
      { error: "Email không khớp với tài khoản quản trị đang đăng nhập." },
      { status: 400 },
    );
  }

  if (!verifyPassword(parsed.data.currentPassword, auth.admin.passwordHash)) {
    return NextResponse.json({ error: "Mật khẩu hiện tại không đúng." }, { status: 400 });
  }

  if (parsed.data.newPassword === parsed.data.currentPassword) {
    return NextResponse.json(
      { error: "Mật khẩu mới không được trùng mật khẩu hiện tại." },
      { status: 400 },
    );
  }

  const otpCheck = await verifyAndConsumeAdminOtp({
    adminId: auth.admin.id,
    purpose: "CHANGE_PASSWORD",
    targetEmail: adminEmail,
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
      passwordHash: hashPassword(parsed.data.newPassword),
      sessionVersion: { increment: 1 },
    },
  });

  await invalidateAllAdminOtps(auth.admin.id);

  const newToken = await createAdminSessionCookieValue(updated);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  attachSessionCookie(res, newToken);
  return res;
}
