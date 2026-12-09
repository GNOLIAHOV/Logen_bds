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
import { PasswordInput } from "@/components/admin/PasswordInput";
import type { EmailTransportSummary } from "@/lib/mailer";

interface AdminSecuritySectionProps {
  initialAdminEmail: string;
  emailTransport: EmailTransportSummary;
}

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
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
  const [pwError, setPwError] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwCooldown, setPwCooldown] = useState(0);
  const [pwExpiresLeft, setPwExpiresLeft] = useState(0);

  // Card 2: Change Admin Email (2-step OTP)
  const [emailNewAddress, setEmailNewAddress] = useState("");
  const [emailCurrentPassword, setEmailCurrentPassword] = useState("");
  const [emailStep, setEmailStep] = useState<1 | 2>(1);
  const [emailChallengeId, setEmailChallengeId] = useState("");
  const [emailOtpCode, setEmailOtpCode] = useState("");
  const [emailDevOtp, setEmailDevOtp] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailCooldown, setEmailCooldown] = useState(0);
  const [emailExpiresLeft, setEmailExpiresLeft] = useState(0);

  useEffect(() => {
    setCurrentAdminEmail(initialAdminEmail);
    setPwEmail(initialAdminEmail);
  }, [initialAdminEmail]);

  useEffect(() => {
    if (pwCooldown <= 0 && pwExpiresLeft <= 0) return;
    const timer = setInterval(() => {
      setPwCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      setPwExpiresLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [pwCooldown, pwExpiresLeft]);

  useEffect(() => {
    if (emailCooldown <= 0 && emailExpiresLeft <= 0) return;
    const timer = setInterval(() => {
      setEmailCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      setEmailExpiresLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [emailCooldown, emailExpiresLeft]);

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
        setPwError(data.error || "Không thể gửi mã xác minh.");
        return;
      }
      setPwChallengeId(data.challengeId || "");
      setPwDevOtp(data.devOtpPreview || "");
      setPwOtpCode("");
      setPwCooldown(typeof data.resendCooldownSec === "number" ? data.resendCooldownSec : 60);
      setPwExpiresLeft(typeof data.expiresInSec === "number" ? data.expiresInSec : 300);
      setPwStep(2);
      toast.success(`Đã gửi mã xác minh 6 số tới ${pwEmail}.`);
    } catch {
      setPwError("Lỗi kết nối máy chủ khi gửi mã.");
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
      setPwError("Mật khẩu nhập lại chưa khớp với mật khẩu mới.");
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
      setPwCooldown(0);
      setPwExpiresLeft(0);
      toast.success("Đã đổi mật khẩu và tự đăng xuất các phiên cũ.");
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
        setEmailError(data.error || "Không thể gửi mã tới email mới.");
        return;
      }
      setEmailChallengeId(data.challengeId || "");
      setEmailDevOtp(data.devOtpPreview || "");
      setEmailOtpCode("");
      setEmailCooldown(typeof data.resendCooldownSec === "number" ? data.resendCooldownSec : 60);
      setEmailExpiresLeft(typeof data.expiresInSec === "number" ? data.expiresInSec : 300);
      setEmailStep(2);
      toast.success(`Đã gửi mã xác minh 6 số tới ${emailNewAddress}.`);
    } catch {
      setEmailError("Lỗi kết nối máy chủ khi gửi mã.");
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
        setEmailError(data.error || "Không thể cập nhật email.");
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
      setEmailStep(1);
      setEmailCooldown(0);
      setEmailExpiresLeft(0);
      toast.success(`Đã đổi email đăng nhập thành ${nextEmail}.`);
      router.refresh();
    } catch {
      setEmailError("Lỗi kết nối máy chủ khi xác minh email.");
    } finally {
      setEmailLoading(false);
    }
  };

  const isDemoEmail = currentAdminEmail.toLowerCase().endsWith("@logen.vn");
  const pwMismatch = pwConfirmPassword.length > 0 && pwNewPassword !== pwConfirmPassword;
  const pwMatched =
    pwConfirmPassword.length >= 8 && pwNewPassword === pwConfirmPassword;

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--navy-900)] text-[var(--gold-400)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Tài khoản quản trị
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-600)]">
              Email đăng nhập hiện tại:{" "}
              <strong className="font-semibold text-[var(--ink-900)]">{currentAdminEmail}</strong>
            </p>
            {!emailTransport.configured && (
              <div className="mt-1.5 space-y-1 text-xs text-[var(--ink-600)]">
                <p>
                  Chưa kết nối hộp thư gửi mail thật, mã xác minh sẽ hiện trên màn hình cục bộ để kiểm thử.
                </p>
                <details className="group">
                  <summary className="cursor-pointer font-semibold text-[var(--navy-900)] hover:underline">
                    Xem cách bật gửi Gmail thật
                  </summary>
                  <p className="mt-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2 text-xs text-[var(--ink-700)]">
                    Mở tệp <code className="font-mono">.env</code> và điền{" "}
                    <code className="font-mono">GMAIL_USER</code> +{" "}
                    <code className="font-mono">GMAIL_APP_PASSWORD</code> (mật khẩu ứng dụng 16 ký tự từ Google), hoặc dùng{" "}
                    <code className="font-mono">RESEND_API_KEY</code> rồi khởi động lại máy chủ.
                  </p>
                </details>
              </div>
            )}
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
            emailTransport.configured
              ? "bg-[var(--success-100)] text-[var(--success-700)]"
              : "bg-[var(--warning-100)] text-[var(--warning-700)]"
          }`}
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{emailTransport.label}</span>
        </span>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* Card 1: Change Password */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                Đổi mật khẩu
              </h3>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--gold-100)] px-2.5 py-0.5 text-xs font-semibold text-[var(--navy-900)]">
              Bước {pwStep}/2
            </span>
          </div>

          <p className="mt-1.5 text-xs text-[var(--ink-600)]">
            Xác minh qua mã 6 số gửi về email trước khi đổi. Các phiên đăng nhập cũ sẽ tự đăng xuất.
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
                  placeholder="tenban@gmail.com"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="pw-current" className="block text-xs font-semibold">
                  Mật khẩu hiện tại
                </label>
                <PasswordInput
                  id="pw-current"
                  required
                  autoComplete="current-password"
                  value={pwCurrentPassword}
                  onChange={(e) => setPwCurrentPassword(e.target.value)}
                  className="mt-1 h-10 px-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={pwLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {pwLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{pwLoading ? "Đang kiểm tra…" : "Gửi mã xác minh"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordStep2Submit} className="mt-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--success-700)]/25 bg-[var(--success-100)] px-3.5 py-2.5 text-xs text-[var(--success-700)]">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Đã gửi mã 6 số tới {pwEmail}.</span>
                </div>
                <span className="font-mono font-semibold">
                  {pwExpiresLeft > 0 ? `Còn ${formatCountdown(pwExpiresLeft)}` : "Mã đã hết hạn"}
                </span>
              </div>

              {pwDevOtp && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--warning-700)]/30 bg-[var(--warning-100)] px-3.5 py-2 text-xs text-[var(--warning-700)]">
                  <div>
                    <span className="font-medium">Mã thử cục bộ: </span>
                    <strong className="font-mono text-base font-bold text-[var(--navy-950)]">
                      {pwDevOtp}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPwOtpCode(pwDevOtp)}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
                  >
                    Điền nhanh mã
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="pw-otp-code" className="block text-xs font-semibold">
                  Mã xác minh (6 chữ số)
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
                  placeholder="Nhập 6 chữ số"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 font-mono text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="pw-new" className="block text-xs font-semibold">
                    Mật khẩu mới (tối thiểu 8 ký tự)
                  </label>
                  <PasswordInput
                    id="pw-new"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={pwNewPassword}
                    onChange={(e) => setPwNewPassword(e.target.value)}
                    className="mt-1 h-10 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="pw-confirm" className="block text-xs font-semibold">
                    Nhập lại mật khẩu mới
                  </label>
                  <PasswordInput
                    id="pw-confirm"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={pwConfirmPassword}
                    onChange={(e) => setPwConfirmPassword(e.target.value)}
                    className="mt-1 h-10 px-3 text-sm"
                  />
                  {pwMismatch && (
                    <p className="mt-1 text-xs font-medium text-[var(--danger-700)]">
                      Mật khẩu nhập lại chưa khớp.
                    </p>
                  )}
                  {pwMatched && (
                    <p className="mt-1 text-xs font-medium text-[var(--success-700)]">
                      Mật khẩu mới đã khớp.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={pwLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--gold-500)] px-4 py-2.5 text-sm font-bold text-[var(--navy-950)] disabled:opacity-60"
                >
                  {pwLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{pwLoading ? "Đang cập nhật…" : "Đổi mật khẩu"}</span>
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

        {/* Card 2: Change Admin Login Email */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-[var(--gold-600)]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                Đổi email đăng nhập
              </h3>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--gold-100)] px-2.5 py-0.5 text-xs font-semibold text-[var(--navy-900)]">
              Bước {emailStep}/2
            </span>
          </div>

          <p className="mt-1.5 text-xs text-[var(--ink-600)]">
            {isDemoEmail
              ? "Tài khoản đang dùng email mẫu nội bộ. Hãy đổi sang Gmail thật để nhận mã khi cần."
              : "Dùng để đăng nhập và nhận mã xác minh. Mã 6 số sẽ gửi tới email mới trước khi áp dụng."}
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
                  Email quản trị mới
                </label>
                <input
                  id="admin-new-email"
                  type="email"
                  required
                  value={emailNewAddress}
                  onChange={(e) => setEmailNewAddress(e.target.value)}
                  placeholder="tenban@gmail.com"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="email-current-pw" className="block text-xs font-semibold">
                  Mật khẩu hiện tại để xác nhận
                </label>
                <PasswordInput
                  id="email-current-pw"
                  required
                  autoComplete="current-password"
                  value={emailCurrentPassword}
                  onChange={(e) => setEmailCurrentPassword(e.target.value)}
                  className="mt-1 h-10 px-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={emailLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--navy-900)] bg-[var(--surface-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--navy-900)] disabled:opacity-60"
              >
                {emailLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{emailLoading ? "Đang gửi…" : "Gửi mã tới email mới"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleEmailStep2Submit} className="mt-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--success-700)]/25 bg-[var(--success-100)] px-3.5 py-2.5 text-xs text-[var(--success-700)]">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Đã gửi mã 6 số tới {emailNewAddress}.</span>
                </div>
                <span className="font-mono font-semibold">
                  {emailExpiresLeft > 0 ? `Còn ${formatCountdown(emailExpiresLeft)}` : "Mã đã hết hạn"}
                </span>
              </div>

              {emailDevOtp && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--warning-700)]/30 bg-[var(--warning-100)] px-3.5 py-2 text-xs text-[var(--warning-700)]">
                  <div>
                    <span className="font-medium">Mã thử cục bộ: </span>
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
                  Mã xác minh gửi tới {emailNewAddress}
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
                  placeholder="Nhập 6 chữ số"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 font-mono text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={emailLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {emailLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{emailLoading ? "Đang cập nhật…" : "Xác nhận đổi email"}</span>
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
