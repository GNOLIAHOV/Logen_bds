"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import type { EmailTransportSummary } from "@/lib/mailer";

interface AdminSecuritySectionProps {
  initialAdminEmail: string;
  emailTransport: EmailTransportSummary;
}

export function AdminSecuritySection({
  initialAdminEmail,
  emailTransport,
}: AdminSecuritySectionProps) {
  const router = useRouter();
  const [currentAdminEmail, setCurrentAdminEmail] = useState(initialAdminEmail);

  // Card 1: Change Password (2-step OTP)
  const [pwEmail, setPwEmail] = useState(initialAdminEmail);
  const [pwCurrentPassword, setPwCurrentPassword] = useState("");
  const [pwStep, setPwStep] = useState<1 | 2>(1);
  const [pwChallengeId, setPwChallengeId] = useState("");
  const [pwOtpCode, setPwOtpCode] = useState("");
  const [pwNewPassword, setPwNewPassword] = useState("");
  const [pwConfirmPassword, setPwConfirmPassword] = useState("");
  const [pwDevOtp, setPwDevOtp] = useState("");
  const [pwStatusNote, setPwStatusNote] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwCooldown, setPwCooldown] = useState(0);

  // Card 2: Change Admin Email (2-step OTP)
  const [emailNewAddress, setEmailNewAddress] = useState("");
  const [emailCurrentPassword, setEmailCurrentPassword] = useState("");
  const [emailStep, setEmailStep] = useState<1 | 2>(1);
  const [emailChallengeId, setEmailChallengeId] = useState("");
  const [emailOtpCode, setEmailOtpCode] = useState("");
  const [emailDevOtp, setEmailDevOtp] = useState("");
  const [emailStatusNote, setEmailStatusNote] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailCooldown, setEmailCooldown] = useState(0);

  useEffect(() => {
    setCurrentAdminEmail(initialAdminEmail);
    setPwEmail(initialAdminEmail);
  }, [initialAdminEmail]);

  useEffect(() => {
    if (pwCooldown <= 0) return;
    const timer = setInterval(() => {
      setPwCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [pwCooldown]);

  useEffect(() => {
    if (emailCooldown <= 0) return;
    const timer = setInterval(() => {
      setEmailCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [emailCooldown]);

  const requestPasswordOtp = async () => {
    setPwError("");
    setPwLoading(true);
    try {
      const res = await fetch("/api/admin/auth/password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: pwEmail,
          currentPassword: pwCurrentPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (typeof data.retryAfterSec === "number") {
          setPwCooldown(data.retryAfterSec);
        }
        setPwError(data.error || "Không thể gửi mã OTP.");
        return;
      }
      setPwChallengeId(data.challengeId || "");
      setPwDevOtp(data.devOtpPreview || "");
      setPwStatusNote(data.message || "Đã gửi mã OTP tới email quản trị.");
      setPwOtpCode("");
      setPwCooldown(typeof data.resendCooldownSec === "number" ? data.resendCooldownSec : 60);
      setPwStep(2);
      toast.success("Đã xác minh email tồn tại và gửi mã OTP 6 số.");
    } catch {
      setPwError("Lỗi kết nối máy chủ khi yêu cầu mã OTP.");
    } finally {
      setPwLoading(false);
    }
  };

  const handlePasswordStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestPasswordOtp();
  };

  const handlePasswordStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError("");
    if (pwNewPassword !== pwConfirmPassword) {
      setPwError("Mật khẩu xác nhận không khớp với mật khẩu mới.");
      return;
    }
    setPwLoading(true);
    try {
      const res = await fetch("/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: pwEmail,
          currentPassword: pwCurrentPassword,
          newPassword: pwNewPassword,
          otpCode: pwOtpCode,
          challengeId: pwChallengeId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwError(data.error || "Không thể đổi mật khẩu.");
        return;
      }
      setPwStep(1);
      setPwCurrentPassword("");
      setPwNewPassword("");
      setPwConfirmPassword("");
      setPwOtpCode("");
      setPwChallengeId("");
      setPwDevOtp("");
      setPwStatusNote("");
      setPwCooldown(0);
      toast.success("Đã xác minh OTP, đổi mật khẩu và đăng xuất các phiên cũ.");
      router.refresh();
    } catch {
      setPwError("Lỗi kết nối máy chủ khi cập nhật mật khẩu.");
    } finally {
      setPwLoading(false);
    }
  };

  const requestEmailChangeOtp = async () => {
    setEmailError("");
    setEmailLoading(true);
    try {
      const res = await fetch("/api/admin/auth/email/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newEmail: emailNewAddress,
          currentPassword: emailCurrentPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (typeof data.retryAfterSec === "number") {
          setEmailCooldown(data.retryAfterSec);
        }
        setEmailError(data.error || "Không thể gửi mã OTP tới email mới.");
        return;
      }
      setEmailChallengeId(data.challengeId || "");
      setEmailDevOtp(data.devOtpPreview || "");
      setEmailStatusNote(data.message || "Đã gửi mã OTP tới email mới.");
      setEmailOtpCode("");
      setEmailCooldown(typeof data.resendCooldownSec === "number" ? data.resendCooldownSec : 60);
      setEmailStep(2);
      toast.success("Đã gửi mã OTP xác minh tới email mới.");
    } catch {
      setEmailError("Lỗi kết nối máy chủ khi gửi OTP.");
    } finally {
      setEmailLoading(false);
    }
  };

  const handleEmailStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestEmailChangeOtp();
  };

  const handleEmailStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    setEmailLoading(true);
    try {
      const res = await fetch("/api/admin/auth/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newEmail: emailNewAddress,
          currentPassword: emailCurrentPassword,
          otpCode: emailOtpCode,
          challengeId: emailChallengeId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailError(data.error || "Không thể cập nhật email quản trị.");
        return;
      }
      const nextEmail = String(data.email || emailNewAddress).trim();
      setCurrentAdminEmail(nextEmail);
      setPwEmail(nextEmail);
      setEmailNewAddress("");
      setEmailCurrentPassword("");
      setEmailOtpCode("");
      setEmailChallengeId("");
      setEmailDevOtp("");
      setEmailStatusNote("");
      setEmailStep(1);
      setEmailCooldown(0);
      toast.success(`Đã cập nhật email quản trị thành ${nextEmail}.`);
      router.refresh();
    } catch {
      setEmailError("Lỗi kết nối máy chủ khi xác minh email.");
    } finally {
      setEmailLoading(false);
    }
  };

  const isDemoEmail = currentAdminEmail.toLowerCase().endsWith("@logen.vn");

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--navy-900)] text-[var(--gold-400)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Bảo mật tài khoản và xác minh 2 bước OTP
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-600)]">
              Email quản trị hiện tại:{" "}
              <strong className="font-semibold text-[var(--ink-900)]">{currentAdminEmail}</strong>
            </p>
            {!emailTransport.configured && (
              <p className="mt-1 text-xs text-[var(--warning-700)]">
                Để gửi OTP tới hộp thư thật, cấu hình <code className="font-mono">RESEND_API_KEY</code> hoặc{" "}
                <code className="font-mono">GMAIL_USER</code> +{" "}
                <code className="font-mono">GMAIL_APP_PASSWORD</code> trong tệp <code className="font-mono">.env</code>.
              </p>
            )}
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-semibold sm:self-center ${
            emailTransport.configured
              ? "bg-[var(--success-100)] text-[var(--success-700)]"
              : "bg-[var(--warning-100)] text-[var(--warning-700)]"
          }`}
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{emailTransport.label}</span>
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Card 1: Change Password 2-Step OTP */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                Đổi mật khẩu (Xác minh 2 bước OTP)
              </h3>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--gold-100)] px-2.5 py-0.5 text-xs font-semibold text-[var(--navy-900)]">
              Bước {pwStep}/2
            </span>
          </div>

          <p className="mt-1.5 text-xs text-[var(--ink-600)]">
            Hệ thống kiểm tra email có tồn tại trong tài khoản quản trị rồi mới gửi mã OTP 6 số. Sau khi đổi mật khẩu, mọi phiên đăng nhập cũ tự động đăng xuất.
          </p>

          {pwError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[var(--danger-700)]/30 bg-[var(--danger-100)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger-700)]"
            >
              {pwError}
            </div>
          )}

          {pwStep === 1 ? (
            <form onSubmit={handlePasswordStep1Submit} className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="pw-email-check" className="block text-xs font-semibold">
                  Email quản trị cần xác minh
                </label>
                <input
                  id="pw-email-check"
                  type="email"
                  required
                  value={pwEmail}
                  onChange={(e) => setPwEmail(e.target.value)}
                  placeholder="admin@tenmien.vn"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="pw-current" className="block text-xs font-semibold">
                  Mật khẩu hiện tại
                </label>
                <input
                  id="pw-current"
                  type="password"
                  required
                  value={pwCurrentPassword}
                  onChange={(e) => setPwCurrentPassword(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={pwLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {pwLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{pwLoading ? "Đang kiểm tra…" : "Kiểm tra email & gửi mã OTP"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordStep2Submit} className="mt-4 space-y-3.5">
              <div className="rounded-xl border border-[var(--success-700)]/25 bg-[var(--success-100)] px-3.5 py-2.5 text-xs text-[var(--success-700)]">
                <div className="flex items-start gap-2 font-semibold">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Đã xác nhận email tồn tại ({pwEmail}). {pwStatusNote}</span>
                </div>
              </div>

              {pwDevOtp && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--warning-700)]/30 bg-[var(--warning-100)] px-3.5 py-2.5 text-xs text-[var(--warning-700)]">
                  <div>
                    <span className="font-medium">Mã OTP thử nghiệm cục bộ: </span>
                    <strong className="font-mono text-base font-bold text-[var(--navy-950)]">
                      {pwDevOtp}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPwOtpCode(pwDevOtp)}
                    className="rounded-lg bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)] border border-[var(--border-subtle)]"
                  >
                    Điền nhanh mã
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="pw-otp-code" className="block text-xs font-semibold">
                  Mã xác minh OTP (6 chữ số)
                </label>
                <input
                  id="pw-otp-code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={pwOtpCode}
                  onChange={(e) => setPwOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Nhập 6 số OTP"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 font-mono text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="pw-new" className="block text-xs font-semibold">
                    Mật khẩu mới (tối thiểu 8 ký tự)
                  </label>
                  <input
                    id="pw-new"
                    type="password"
                    required
                    minLength={8}
                    value={pwNewPassword}
                    onChange={(e) => setPwNewPassword(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="pw-confirm" className="block text-xs font-semibold">
                    Nhập lại mật khẩu mới
                  </label>
                  <input
                    id="pw-confirm"
                    type="password"
                    required
                    minLength={8}
                    value={pwConfirmPassword}
                    onChange={(e) => setPwConfirmPassword(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={pwLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--gold-500)] px-4 py-2.5 text-sm font-bold text-[var(--navy-950)] disabled:opacity-60"
                >
                  {pwLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{pwLoading ? "Đang xác minh…" : "Xác nhận OTP & đổi mật khẩu"}</span>
                </button>

                <button
                  type="button"
                  disabled={pwLoading || pwCooldown > 0}
                  onClick={requestPasswordOtp}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2.5 text-xs font-semibold text-[var(--ink-700)] disabled:opacity-60"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pwCooldown > 0 ? `Gửi lại (${pwCooldown}s)` : "Gửi lại mã"}</span>
                </button>

                <button
                  type="button"
                  disabled={pwLoading}
                  onClick={() => {
                    setPwStep(1);
                    setPwError("");
                  }}
                  className="rounded-xl px-3 py-2.5 text-xs font-semibold text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                >
                  Quay lại bước 1
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Card 2: Update Real Admin Email (2-Step OTP) */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                Email quản trị nhận mã OTP
              </h3>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--gold-100)] px-2.5 py-0.5 text-xs font-semibold text-[var(--navy-900)]">
              Bước {emailStep}/2
            </span>
          </div>

          <p className="mt-1.5 text-xs text-[var(--ink-600)]">
            {isDemoEmail
              ? "Tài khoản đang dùng email mẫu nội bộ. Hãy đổi sang Gmail hoặc email thật của bạn để nhận mã OTP khi đổi hoặc quên mật khẩu."
              : "Cập nhật email đăng nhập quản trị mới. Mã OTP xác minh sẽ được gửi trực tiếp tới email mới trước khi áp dụng."}
          </p>

          {emailError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[var(--danger-700)]/30 bg-[var(--danger-100)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger-700)]"
            >
              {emailError}
            </div>
          )}

          {emailStep === 1 ? (
            <form onSubmit={handleEmailStep1Submit} className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="admin-new-email" className="block text-xs font-semibold">
                  Email quản trị mới (Gmail / email thật)
                </label>
                <input
                  id="admin-new-email"
                  type="email"
                  required
                  value={emailNewAddress}
                  onChange={(e) => setEmailNewAddress(e.target.value)}
                  placeholder="vi-du-cua-ban@gmail.com"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="email-current-pw" className="block text-xs font-semibold">
                  Mật khẩu hiện tại để xác nhận
                </label>
                <input
                  id="email-current-pw"
                  type="password"
                  required
                  value={emailCurrentPassword}
                  onChange={(e) => setEmailCurrentPassword(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={emailLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--navy-900)] bg-[var(--surface-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--navy-900)] disabled:opacity-60"
              >
                {emailLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{emailLoading ? "Đang gửi OTP…" : "Gửi mã OTP tới email mới"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleEmailStep2Submit} className="mt-4 space-y-3.5">
              <div className="rounded-xl border border-[var(--success-700)]/25 bg-[var(--success-100)] px-3.5 py-2.5 text-xs text-[var(--success-700)]">
                <div className="flex items-start gap-2 font-semibold">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{emailStatusNote}</span>
                </div>
              </div>

              {emailDevOtp && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--warning-700)]/30 bg-[var(--warning-100)] px-3.5 py-2.5 text-xs text-[var(--warning-700)]">
                  <div>
                    <span className="font-medium">Mã OTP thử nghiệm cục bộ: </span>
                    <strong className="font-mono text-base font-bold text-[var(--navy-950)]">
                      {emailDevOtp}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEmailOtpCode(emailDevOtp)}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
                  >
                    Điền nhanh mã
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="email-otp-code" className="block text-xs font-semibold">
                  Mã xác minh OTP gửi tới {emailNewAddress}
                </label>
                <input
                  id="email-otp-code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={emailOtpCode}
                  onChange={(e) => setEmailOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Nhập 6 số OTP"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 font-mono text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={emailLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {emailLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{emailLoading ? "Đang cập nhật…" : "Xác nhận đổi email quản trị"}</span>
                </button>

                <button
                  type="button"
                  disabled={emailLoading || emailCooldown > 0}
                  onClick={requestEmailChangeOtp}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2.5 text-xs font-semibold text-[var(--ink-700)] disabled:opacity-60"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{emailCooldown > 0 ? `Gửi lại (${emailCooldown}s)` : "Gửi lại mã"}</span>
                </button>

                <button
                  type="button"
                  disabled={emailLoading}
                  onClick={() => {
                    setEmailStep(1);
                    setEmailError("");
                  }}
                  className="rounded-xl px-3 py-2.5 text-xs font-semibold text-[var(--ink-600)] hover:text-[var(--navy-900)]"
                >
                  Hủy
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
