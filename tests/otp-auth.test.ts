import { afterAll, describe, expect, it } from "vitest";
import { POST as requestEmailOtp } from "@/app/api/admin/auth/email/request-otp/route";
import { POST as changeAdminEmail } from "@/app/api/admin/auth/email/route";
import { POST as requestForgotOtp } from "@/app/api/admin/auth/forgot-password/request-otp/route";
import { POST as verifyForgotOtp } from "@/app/api/admin/auth/forgot-password/verify/route";
import { POST as adminLogin } from "@/app/api/admin/auth/login/route";
import { POST as requestPasswordOtp } from "@/app/api/admin/auth/password/request-otp/route";
import { POST as changePassword } from "@/app/api/admin/auth/password/route";
import {
  generateOtpCode,
  isLocalOtpPreviewAllowed,
  maskEmail,
  normalizeEmail,
} from "@/lib/admin-otp";
import { prisma } from "@/lib/db";
import { getEmailTransportSummary } from "@/lib/mailer";
import { hashPassword } from "@/lib/password";

const adminEmail = process.env.ADMIN_EMAIL || "admin@logen.vn";
const adminPassword = process.env.ADMIN_PASSWORD || "LogenAdmin@2026";

function extractCookie(setCookieHeader: string | null): string {
  if (!setCookieHeader) return "";
  return setCookieHeader.split(";")[0] || "";
}

async function loginAs(email: string, password: string, ip: string): Promise<string> {
  const res = await adminLogin(
    new Request("http://localhost:3001/api/admin/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify({ email, password }),
    }),
  );
  expect(res.status).toBe(200);
  return extractCookie(res.headers.get("set-cookie"));
}

afterAll(async () => {
  await prisma.adminOtpChallenge.deleteMany({}).catch(() => {});
  const current = await prisma.adminUser.findFirst({ orderBy: { createdAt: "asc" } });
  if (current) {
    await prisma.adminUser.update({
      where: { id: current.id },
      data: {
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        sessionVersion: 1,
      },
    });
  }
});

describe("Admin OTP helpers & email transport detection", () => {
  it("generates 6-digit OTPs, normalizes emails, and masks addresses cleanly", () => {
    const code = generateOtpCode();
    expect(code).toMatch(/^\d{6}$/);
    expect(normalizeEmail("  Admin@Logen.VN ")).toBe("admin@logen.vn");
    expect(maskEmail("admin@logen.vn")).toBe("ad***@logen.vn");
    expect(maskEmail("a@gmail.com")).toBe("a***@gmail.com");
  });

  it("allows localhost OTP preview by default but blocks non-localhost hosts and OTP_LOCAL_PREVIEW=false", () => {
    const prevPreview = process.env.OTP_LOCAL_PREVIEW;
    delete process.env.OTP_LOCAL_PREVIEW;

    expect(isLocalOtpPreviewAllowed(new Request("http://localhost:3001/api/test"))).toBe(true);
    expect(isLocalOtpPreviewAllowed(new Request("http://127.0.0.1:3001/api/test"))).toBe(true);
    expect(isLocalOtpPreviewAllowed(new Request("https://logen.vn/api/test"))).toBe(false);

    process.env.OTP_LOCAL_PREVIEW = "false";
    expect(isLocalOtpPreviewAllowed(new Request("http://localhost:3001/api/test"))).toBe(false);

    if (prevPreview === undefined) {
      delete process.env.OTP_LOCAL_PREVIEW;
    } else {
      process.env.OTP_LOCAL_PREVIEW = prevPreview;
    }
  });

  it("detects Resend, Gmail SMTP, generic SMTP, Webhook, and unconfigured transports accurately", () => {
    const envKeys = [
      "EMAIL_PROVIDER",
      "RESEND_API_KEY",
      "GMAIL_USER",
      "GMAIL_APP_PASSWORD",
      "SMTP_HOST",
      "SMTP_USER",
      "SMTP_PASS",
      "EMAIL_WEBHOOK_URL",
    ] as const;
    const backup: Record<string, string | undefined> = {};
    for (const key of envKeys) {
      backup[key] = process.env[key];
      delete process.env[key];
    }

    try {
      expect(getEmailTransportSummary().provider).toBe("UNCONFIGURED");

      process.env.RESEND_API_KEY = "re_test_123";
      expect(getEmailTransportSummary().provider).toBe("RESEND");

      delete process.env.RESEND_API_KEY;
      process.env.GMAIL_USER = "sender@gmail.com";
      process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";
      expect(getEmailTransportSummary().provider).toBe("GMAIL_SMTP");

      delete process.env.GMAIL_USER;
      delete process.env.GMAIL_APP_PASSWORD;
      process.env.SMTP_HOST = "smtp.mailgun.org";
      process.env.SMTP_USER = "postmaster";
      process.env.SMTP_PASS = "secret";
      expect(getEmailTransportSummary().provider).toBe("SMTP");

      delete process.env.SMTP_HOST;
      process.env.EMAIL_WEBHOOK_URL = "https://example.com/hook";
      expect(getEmailTransportSummary().provider).toBe("WEBHOOK");
    } finally {
      for (const key of envKeys) {
        if (backup[key] === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = backup[key];
        }
      }
    }
  });
});

describe("2-step OTP password change, admin email rotation, and forgot password APIs", () => {
  it("checks email existence, verifies current password, enforces resend cooldown & blocks non-localhost preview", async () => {
    await prisma.adminOtpChallenge.deleteMany({});
    const cookie = await loginAs(adminEmail, adminPassword, "10.0.10.1");

    // Non-existent email -> 404
    const missingEmailRes = await requestPasswordOtp(
      new Request("http://localhost:3001/api/admin/auth/password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-forwarded-for": "10.0.10.2" },
        body: JSON.stringify({
          email: "khongtontai@gmail.com",
          currentPassword: adminPassword,
        }),
      }),
    );
    expect(missingEmailRes.status).toBe(404);
    const missingData = await missingEmailRes.json();
    expect(missingData.emailExists).toBe(false);

    // Wrong current password -> 400
    const wrongPwRes = await requestPasswordOtp(
      new Request("http://localhost:3001/api/admin/auth/password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-forwarded-for": "10.0.10.3" },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword: "WrongPassword@123",
        }),
      }),
    );
    expect(wrongPwRes.status).toBe(400);

    // Production or non-localhost without email provider & without OTP_LOCAL_PREVIEW=true -> 503 (never leaks OTP!)
    const prevPreviewFlag = process.env.OTP_LOCAL_PREVIEW;
    delete process.env.OTP_LOCAL_PREVIEW;
    const prodBlockedRes = await requestPasswordOtp(
      new Request("https://logen.vn/api/admin/auth/password/request-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          host: "logen.vn",
          cookie,
          "x-forwarded-for": "10.0.10.4",
        },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword: adminPassword,
        }),
      }),
    );
    if (prevPreviewFlag !== undefined) {
      process.env.OTP_LOCAL_PREVIEW = prevPreviewFlag;
    }
    expect(prodBlockedRes.status).toBe(503);

    // Valid localhost request -> 200 with 6-digit preview OTP
    const okRes = await requestPasswordOtp(
      new Request("http://localhost:3001/api/admin/auth/password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-forwarded-for": "10.0.10.5" },
        body: JSON.stringify({
          email: `  ${adminEmail.toUpperCase()} `,
          currentPassword: adminPassword,
        }),
      }),
    );
    expect(okRes.status).toBe(200);
    const okData = await okRes.json();
    expect(okData.emailExists).toBe(true);
    expect(okData.deliveryChannel).toBe("LOCAL_PREVIEW");
    expect(okData.devOtpPreview).toMatch(/^\d{6}$/);

    // Immediate resend within 60s -> 429
    const cooldownRes = await requestPasswordOtp(
      new Request("http://localhost:3001/api/admin/auth/password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-forwarded-for": "10.0.10.6" },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword: adminPassword,
        }),
      }),
    );
    expect(cooldownRes.status).toBe(429);

    // Wrong OTP decrements remainingAttempts, valid OTP succeeds, replay fails
    const badOtpRes = await changePassword(
      new Request("http://localhost:3001/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-forwarded-for": "10.0.10.7" },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword: adminPassword,
          newPassword: "RotatedPass@2026",
          otpCode: okData.devOtpPreview === "000000" ? "111111" : "000000",
          challengeId: okData.challengeId,
        }),
      }),
    );
    expect(badOtpRes.status).toBe(400);
    const badOtpData = await badOtpRes.json();
    expect(badOtpData.remainingAttempts).toBe(4);

    const verifyOkRes = await changePassword(
      new Request("http://localhost:3001/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-forwarded-for": "10.0.10.8" },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword: adminPassword,
          newPassword: "RotatedPass@2026",
          otpCode: okData.devOtpPreview,
          challengeId: okData.challengeId,
        }),
      }),
    );
    expect(verifyOkRes.status).toBe(200);

    // Replay same OTP must fail
    const newCookie = extractCookie(verifyOkRes.headers.get("set-cookie"));
    const replayRes = await changePassword(
      new Request("http://localhost:3001/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: newCookie, "x-forwarded-for": "10.0.10.9" },
        body: JSON.stringify({
          email: adminEmail,
          currentPassword: "RotatedPass@2026",
          newPassword: "RotatedPass2@2026",
          otpCode: okData.devOtpPreview,
          challengeId: okData.challengeId,
        }),
      }),
    );
    expect(replayRes.status).toBe(400);

    // Restore original password
    await prisma.adminUser.update({
      where: { email: adminEmail },
      data: { passwordHash: hashPassword(adminPassword), sessionVersion: 1 },
    });
  });

  it("updates admin email via OTP", async () => {
    await prisma.adminOtpChallenge.deleteMany({});
    const cookie = await loginAs(adminEmail, adminPassword, "10.0.11.1");

    // Same email rejected
    const sameEmailRes = await requestEmailOtp(
      new Request("http://localhost:3001/api/admin/auth/email/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-forwarded-for": "10.0.11.2" },
        body: JSON.stringify({
          newEmail: adminEmail,
          currentPassword: adminPassword,
        }),
      }),
    );
    expect(sameEmailRes.status).toBe(400);

    // Valid new email receives OTP
    const newEmail = "real.owner@gmail.com";
    const emailOtpRes = await requestEmailOtp(
      new Request("http://localhost:3001/api/admin/auth/email/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-forwarded-for": "10.0.11.3" },
        body: JSON.stringify({
          newEmail,
          currentPassword: adminPassword,
        }),
      }),
    );
    expect(emailOtpRes.status).toBe(200);
    const emailOtpData = await emailOtpRes.json();
    expect(emailOtpData.devOtpPreview).toMatch(/^\d{6}$/);

    const emailVerifyRes = await changeAdminEmail(
      new Request("http://localhost:3001/api/admin/auth/email", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie, "x-forwarded-for": "10.0.11.4" },
        body: JSON.stringify({
          newEmail,
          currentPassword: adminPassword,
          otpCode: emailOtpData.devOtpPreview,
          challengeId: emailOtpData.challengeId,
        }),
      }),
    );
    expect(emailVerifyRes.status).toBe(200);
    const emailVerifyData = await emailVerifyRes.json();
    expect(emailVerifyData.email).toBe(newEmail);
  });

  it("supports forgot-password OTP reset and atomic 5-attempt lockout on /admin/login", async () => {
    await prisma.adminOtpChallenge.deleteMany({});
    const activeAdmin = await prisma.adminUser.findFirst({ orderBy: { createdAt: "asc" } });
    const newEmail = activeAdmin?.email || adminEmail;

    // Forgot password: unknown email returns neutral 200 without OTP preview or existence leak
    const forgotMissing = await requestForgotOtp(
      new Request("http://localhost:3001/api/admin/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.11.5" },
        body: JSON.stringify({ email: "nobody@gmail.com" }),
      }),
    );
    expect(forgotMissing.status).toBe(200);
    const forgotMissingData = await forgotMissing.json();
    expect(forgotMissingData.ok).toBe(true);
    expect(forgotMissingData.challengeId).toBe("");
    expect(forgotMissingData.devOtpPreview).toBeUndefined();

    const verifyMissing = await verifyForgotOtp(
      new Request("http://localhost:3001/api/admin/auth/forgot-password/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.11.5" },
        body: JSON.stringify({
          email: "nobody@gmail.com",
          otpCode: "123456",
          newPassword: "RecoveredPass@2026",
        }),
      }),
    );
    expect(verifyMissing.status).toBe(400);

    // Forgot password: valid new email -> OTP issued with neutral public response shape
    const forgotOk = await requestForgotOtp(
      new Request("http://localhost:3001/api/admin/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.11.6" },
        body: JSON.stringify({ email: newEmail }),
      }),
    );
    expect(forgotOk.status).toBe(200);
    const forgotData = await forgotOk.json();
    expect(forgotData.ok).toBe(true);
    expect(forgotData.challengeId).toBe("");
    expect(forgotData.deliveryChannel).toBeUndefined();
    expect(forgotData.devOtpPreview).toMatch(/^\d{6}$/);

    // 5 wrong attempts return uniform 400 without remainingAttempts and lock the OTP atomically
    const wrongCode = forgotData.devOtpPreview === "000000" ? "999999" : "000000";
    for (let i = 1; i <= 5; i++) {
      const attemptRes = await verifyForgotOtp(
        new Request("http://localhost:3001/api/admin/auth/forgot-password/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-forwarded-for": `10.0.12.${i}` },
          body: JSON.stringify({
            email: newEmail,
            otpCode: wrongCode,
            newPassword: "RecoveredPass@2026",
            challengeId: forgotData.challengeId,
          }),
        }),
      );
      expect(attemptRes.status).toBe(400);
      const attemptData = await attemptRes.json();
      expect(attemptData.remainingAttempts).toBeUndefined();
    }

    // Even the real OTP must fail once the 5-attempt limit is exhausted
    const lockedAttempt = await verifyForgotOtp(
      new Request("http://localhost:3001/api/admin/auth/forgot-password/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.12.99" },
        body: JSON.stringify({
          email: newEmail,
          otpCode: forgotData.devOtpPreview,
          newPassword: "RecoveredPass@2026",
          challengeId: forgotData.challengeId,
        }),
      }),
    );
    expect(lockedAttempt.status).toBe(400);

    // Clear cooldown in DB and issue fresh OTP for final recovery verification
    await prisma.adminOtpChallenge.deleteMany({});
    const freshForgot = await requestForgotOtp(
      new Request("http://localhost:3001/api/admin/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.11.7" },
        body: JSON.stringify({ email: newEmail }),
      }),
    );
    expect(freshForgot.status).toBe(200);
    const freshData = await freshForgot.json();

    const resetRes = await verifyForgotOtp(
      new Request("http://localhost:3001/api/admin/auth/forgot-password/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.11.8" },
        body: JSON.stringify({
          email: newEmail,
          otpCode: freshData.devOtpPreview,
          newPassword: "RecoveredPass@2026",
          challengeId: freshData.challengeId,
        }),
      }),
    );
    expect(resetRes.status).toBe(200);

    // Login succeeds with updated email & recovered password
    await loginAs(newEmail, "RecoveredPass@2026", "10.0.11.9");
  });
});
