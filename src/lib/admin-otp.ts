import { randomInt } from "node:crypto";
import { prisma } from "@/lib/db";
import { sendTransactionalEmail, type TransactionalEmailChannel } from "@/lib/mailer";
import { hashPassword, verifyPassword } from "@/lib/password";

export const OTP_TTL_MS = 5 * 60_000;
export const OTP_RESEND_COOLDOWN_MS = 60_000;
export const OTP_MAX_ATTEMPTS = 5;

export type AdminOtpPurpose = "CHANGE_PASSWORD" | "CHANGE_EMAIL" | "RESET_PASSWORD";

export type OtpIssueResult =
  | {
      ok: true;
      challengeId: string;
      maskedEmail: string;
      targetEmail: string;
      expiresInSec: number;
      resendCooldownSec: number;
      deliveryChannel: Exclude<TransactionalEmailChannel, "EMAIL_UNCONFIGURED" | "EMAIL_FAILED"> | "LOCAL_PREVIEW";
      devOtpPreview?: string;
      message: string;
    }
  | {
      ok: false;
      status: number;
      error: string;
      retryAfterSec?: number;
    };

export type OtpVerifyResult =
  | { ok: true; challengeId: string }
  | { ok: false; status: number; error: string; remainingAttempts?: number };

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function maskEmail(email: string): string {
  const normalized = normalizeEmail(email);
  const atIndex = normalized.indexOf("@");
  if (atIndex <= 0) return "***";
  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  const visible = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${visible}***@${domain}`;
}

export function generateOtpCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function extractLoopbackHostname(req: Request): string {
  try {
    return new URL(req.url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

export function isLocalOtpPreviewAllowed(req?: Request): boolean {
  if (process.env.NODE_ENV === "production") {
    return false;
  }

  if (process.env.OTP_LOCAL_PREVIEW === "false") return false;

  if (
    process.env.VERCEL ||
    process.env.RAILWAY_ENVIRONMENT ||
    process.env.RENDER ||
    process.env.FLY_APP_NAME
  ) {
    return false;
  }

  if (process.env.OTP_LOCAL_PREVIEW === "true") return true;

  if (req) {
    const hostname = extractLoopbackHostname(req);
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname === "[::1]"
    );
  }

  return true;
}

function buildOtpEmailContent(params: {
  purpose: AdminOtpPurpose;
  code: string;
  brandName: string;
  targetEmail: string;
}): { subject: string; text: string; html: string } {
  const actionLabel =
    params.purpose === "CHANGE_PASSWORD"
      ? "đổi mật khẩu đăng nhập"
      : params.purpose === "CHANGE_EMAIL"
        ? "cập nhật email quản trị"
        : "khôi phục mật khẩu quản trị";

  const safeBrand = escapeHtml(params.brandName);
  const safeEmail = escapeHtml(params.targetEmail);
  const safeCode = escapeHtml(params.code);

  const subject = `[${params.brandName}] Mã OTP xác nhận ${actionLabel}`;
  const text = [
    `Xin chào quản trị viên ${params.brandName},`,
    "",
    `Bạn vừa yêu cầu mã xác minh 2 bước (OTP) để ${actionLabel} cho tài khoản ${params.targetEmail}.`,
    `Mã OTP của bạn là: ${params.code}`,
    "",
    "Mã có hiệu lực trong 5 phút và chỉ sử dụng được một lần (tối đa 5 lần nhập sai).",
    "Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email và kiểm tra lại bảo mật tài khoản.",
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; color: #18222f; line-height: 1.6; max-width: 520px;">
      <h2 style="color: #0f2437; margin: 0 0 12px;">Xác minh 2 bước ${safeBrand}</h2>
      <p style="margin: 0 0 12px;">
        Bạn vừa yêu cầu mã OTP để <strong>${actionLabel}</strong> cho tài khoản <strong>${safeEmail}</strong>.
      </p>
      <div style="background: #f5ecdc; border: 1px solid #c8a262; border-radius: 10px; padding: 14px 18px; text-align: center; margin: 16px 0;">
        <span style="font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #0b1b2b;">${safeCode}</span>
      </div>
      <p style="margin: 0 0 8px; font-size: 13px; color: #526275;">
        Mã có hiệu lực trong <strong>5 phút</strong>, tối đa 5 lần nhập sai và chỉ dùng 1 lần.
      </p>
      <p style="margin: 0; font-size: 12px; color: #7f8d9c;">
        Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.
      </p>
    </div>
  `.trim();

  return { subject, text, html };
}

export async function issueAdminOtpChallenge(params: {
  adminId: string;
  targetEmail: string;
  purpose: AdminOtpPurpose;
  brandName: string;
  req?: Request;
  skipCooldown?: boolean;
}): Promise<OtpIssueResult> {
  const targetEmail = normalizeEmail(params.targetEmail);
  const cooldownCutoff = new Date(Date.now() - OTP_RESEND_COOLDOWN_MS);

  if (!params.skipCooldown) {
    const recent = await prisma.adminOtpChallenge.findFirst({
      where: {
        adminId: params.adminId,
        purpose: params.purpose,
        consumedAt: null,
        createdAt: { gt: cooldownCutoff },
      },
      orderBy: { createdAt: "desc" },
    });
    if (recent) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((recent.createdAt.getTime() + OTP_RESEND_COOLDOWN_MS - Date.now()) / 1000),
      );
      return {
        ok: false,
        status: 429,
        retryAfterSec,
        error: `Vui lòng đợi ${retryAfterSec} giây trước khi gửi lại mã OTP.`,
      };
    }
  }

  const code = generateOtpCode();
  const { subject, text, html } = buildOtpEmailContent({
    purpose: params.purpose,
    code,
    brandName: params.brandName,
    targetEmail,
  });

  const emailRes = await sendTransactionalEmail({
    to: targetEmail,
    brandName: params.brandName,
    subject,
    text,
    html,
    webhookMeta: {
      type: "ADMIN_OTP",
      purpose: params.purpose,
    },
  });

  if (emailRes.delivered) {
    const now = new Date();
    const challenge = await prisma.$transaction(async (tx) => {
      await tx.adminOtpChallenge.updateMany({
        where: {
          adminId: params.adminId,
          purpose: params.purpose,
          consumedAt: null,
        },
        data: { consumedAt: now },
      });
      return tx.adminOtpChallenge.create({
        data: {
          adminId: params.adminId,
          purpose: params.purpose,
          targetEmail,
          codeHash: hashPassword(code),
          attempts: 0,
          maxAttempts: OTP_MAX_ATTEMPTS,
          expiresAt: new Date(Date.now() + OTP_TTL_MS),
        },
      });
    });

    const channel = emailRes.channel as Exclude<
      TransactionalEmailChannel,
      "EMAIL_UNCONFIGURED" | "EMAIL_FAILED"
    >;

    return {
      ok: true,
      challengeId: challenge.id,
      maskedEmail: maskEmail(targetEmail),
      targetEmail,
      expiresInSec: Math.round(OTP_TTL_MS / 1000),
      resendCooldownSec: Math.round(OTP_RESEND_COOLDOWN_MS / 1000),
      deliveryChannel: channel,
      message: `Đã gửi mã 6 số tới ${targetEmail}.`,
    };
  }

  if (emailRes.channel === "EMAIL_UNCONFIGURED") {
    if (!isLocalOtpPreviewAllowed(params.req)) {
      return {
        ok: false,
        status: 503,
        error:
          "Máy chủ chưa cấu hình dịch vụ gửi email (Resend hoặc Gmail SMTP). Vui lòng cấu hình trong .env trước khi gửi mã OTP.",
      };
    }

    const now = new Date();
    const challenge = await prisma.$transaction(async (tx) => {
      await tx.adminOtpChallenge.updateMany({
        where: {
          adminId: params.adminId,
          purpose: params.purpose,
          consumedAt: null,
        },
        data: { consumedAt: now },
      });
      return tx.adminOtpChallenge.create({
        data: {
          adminId: params.adminId,
          purpose: params.purpose,
          targetEmail,
          codeHash: hashPassword(code),
          attempts: 0,
          maxAttempts: OTP_MAX_ATTEMPTS,
          expiresAt: new Date(Date.now() + OTP_TTL_MS),
        },
      });
    });

    console.info(
      `[OTP LOCAL PREVIEW] purpose=${params.purpose} email=${targetEmail} code=${code}`,
    );

    return {
      ok: true,
      challengeId: challenge.id,
      maskedEmail: maskEmail(targetEmail),
      targetEmail,
      expiresInSec: Math.round(OTP_TTL_MS / 1000),
      resendCooldownSec: Math.round(OTP_RESEND_COOLDOWN_MS / 1000),
      deliveryChannel: "LOCAL_PREVIEW",
      devOtpPreview: code,
      message:
        "Chưa kết nối hộp thư gửi email thật, mã 6 số hiển thị bên dưới để kiểm thử.",
    };
  }

  return {
    ok: false,
    status: 502,
    error: emailRes.detail,
  };
}

export async function verifyAndConsumeAdminOtp(params: {
  adminId: string;
  purpose: AdminOtpPurpose;
  targetEmail: string;
  otpCode: string;
  challengeId?: string;
}): Promise<OtpVerifyResult> {
  const targetEmail = normalizeEmail(params.targetEmail);
  const otpCode = params.otpCode.trim();
  const now = new Date();

  const challenge = params.challengeId
    ? await prisma.adminOtpChallenge.findFirst({
        where: {
          id: params.challengeId,
          adminId: params.adminId,
          purpose: params.purpose,
          targetEmail,
        },
      })
    : await prisma.adminOtpChallenge.findFirst({
        where: {
          adminId: params.adminId,
          purpose: params.purpose,
          targetEmail,
          consumedAt: null,
        },
        orderBy: { createdAt: "desc" },
      });

  if (!challenge) {
    return {
      ok: false,
      status: 400,
      error: "Không tìm thấy phiên mã OTP hợp lệ. Vui lòng yêu cầu gửi lại mã mới.",
    };
  }

  if (challenge.consumedAt) {
    return {
      ok: false,
      status: 400,
      error: "Mã OTP này đã được sử dụng hoặc đã bị hủy. Vui lòng yêu cầu mã mới.",
    };
  }

  if (challenge.expiresAt <= now) {
    await prisma.adminOtpChallenge.updateMany({
      where: { id: challenge.id, consumedAt: null },
      data: { consumedAt: now },
    });
    return {
      ok: false,
      status: 400,
      error: "Mã OTP đã hết hạn (quá 5 phút). Vui lòng yêu cầu gửi lại mã mới.",
    };
  }

  const reserved = await prisma.adminOtpChallenge.updateMany({
    where: {
      id: challenge.id,
      consumedAt: null,
      expiresAt: { gt: now },
      attempts: { lt: challenge.maxAttempts },
    },
    data: { attempts: { increment: 1 } },
  });
  if (reserved.count !== 1) {
    await prisma.adminOtpChallenge.updateMany({
      where: { id: challenge.id, consumedAt: null },
      data: { consumedAt: now },
    });
    return {
      ok: false,
      status: 429,
      remainingAttempts: 0,
      error: "Mã OTP đã bị khóa do nhập sai quá số lần cho phép. Vui lòng yêu cầu mã mới.",
    };
  }

  const updatedChallenge = await prisma.adminOtpChallenge.findUnique({
    where: { id: challenge.id },
    select: { attempts: true },
  });
  const nextAttempts = updatedChallenge?.attempts ?? challenge.attempts + 1;
  const remainingAttempts = Math.max(0, challenge.maxAttempts - nextAttempts);

  if (!verifyPassword(otpCode, challenge.codeHash)) {
    if (remainingAttempts === 0) {
      await prisma.adminOtpChallenge.updateMany({
        where: { id: challenge.id, consumedAt: null },
        data: { consumedAt: now },
      });
    }
    return {
      ok: false,
      status: remainingAttempts > 0 ? 400 : 429,
      remainingAttempts,
      error:
        remainingAttempts > 0
          ? `Mã OTP chưa chính xác. Bạn còn ${remainingAttempts} lần thử.`
          : "Mã OTP đã bị khóa do nhập sai 5 lần. Vui lòng yêu cầu mã mới.",
    };
  }

  const consumed = await prisma.adminOtpChallenge.updateMany({
    where: { id: challenge.id, consumedAt: null },
    data: { consumedAt: now },
  });
  if (consumed.count !== 1) {
    return {
      ok: false,
      status: 400,
      error: "Mã OTP đã được sử dụng. Vui lòng yêu cầu mã mới.",
    };
  }

  return { ok: true, challengeId: challenge.id };
}

export async function invalidateAllAdminOtps(adminId: string): Promise<void> {
  await prisma.adminOtpChallenge.updateMany({
    where: { adminId, consumedAt: null },
    data: { consumedAt: new Date() },
  });
}
