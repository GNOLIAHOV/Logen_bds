"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, CheckCircle2, KeyRound, Loader2, Lock, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { PasswordInput } from "@/components/admin/PasswordInput";

interface AdminLoginFormProps {
  nextPath?: string;
  brandName?: string;
}

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function AdminLoginForm({ nextPath = "/admin", brandName = "" }: AdminLoginFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "forgot">("login");

  // Login mode state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Forgot-password OTP mode state
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotChallengeId, setForgotChallengeId] = useState("");
  const [forgotOtpCode, setForgotOtpCode] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [forgotDevOtp, setForgotDevOtp] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotCooldown, setForgotCooldown] = useState(0);
  const [forgotExpiresLeft, setForgotExpiresLeft] = useState(0);

  useEffect(() => {
    if (forgotCooldown <= 0 && forgotExpiresLeft <= 0) return;
    const timer = setInterval(() => {
      setForgotCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      setForgotExpiresLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [forgotCooldown, forgotExpiresLeft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Đăng nhập thất bại.");
        return;
      }
      toast.success("Đăng nhập quản trị thành công.");
      router.push(nextPath || "/admin");
      router.refresh();
    } catch {
      setErrorMsg("Lỗi kết nối máy chủ.");
    } finally {
      setSubmitting(false);
    }
  };

  const requestForgotOtp = async () => {
    setForgotError("");
    setForgotLoading(true);
    try {
      const res = await fetch("/api/admin/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (typeof data.retryAfterSec === "number") {
          setForgotCooldown(data.retryAfterSec);
        }
        setForgotError(data.error || "Không thể gửi mã khôi phục.");
        return;
      }
      setForgotChallengeId(data.challengeId || "");
      setForgotDevOtp(data.devOtpPreview || "");
      setForgotOtpCode("");
      setForgotCooldown(typeof data.resendCooldownSec === "number" ? data.resendCooldownSec : 60);
      setForgotExpiresLeft(typeof data.expiresInSec === "number" ? data.expiresInSec : 300);
      setForgotStep(2);
      toast.success(`Đã gửi mã xác minh 6 số tới ${forgotEmail}.`);
    } catch {
      setForgotError("Lỗi kết nối máy chủ khi yêu cầu mã.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestForgotOtp();
  };

  const handleForgotStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError("");
    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotError("Mật khẩu nhập lại chưa khớp với mật khẩu mới.");
      return;
    }
    setForgotLoading(true);
    try {
      const res = await fetch("/api/admin/auth/forgot-password/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail,
          otpCode: forgotOtpCode,
          newPassword: forgotNewPassword,
          challengeId: forgotChallengeId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setForgotError(data.error || "Không thể đặt lại mật khẩu.");
        return;
      }
      toast.success(data.message || "Đã đặt lại mật khẩu thành công.");
      setEmail(forgotEmail);
      setPassword("");
      setForgotStep(1);
      setForgotChallengeId("");
      setForgotOtpCode("");
      setForgotNewPassword("");
      setForgotConfirmPassword("");
      setForgotDevOtp("");
      setForgotCooldown(0);
      setForgotExpiresLeft(0);
      setErrorMsg("");
      setMode("login");
    } catch {
      setForgotError("Lỗi kết nối máy chủ khi đặt lại mật khẩu.");
    } finally {
      setForgotLoading(false);
    }
  };

  const forgotMismatch =
    forgotConfirmPassword.length > 0 && forgotNewPassword !== forgotConfirmPassword;
  const forgotMatched =
    forgotConfirmPassword.length >= 8 && forgotNewPassword === forgotConfirmPassword;

  if (mode === "forgot") {
    return (
      <div className="w-full max-w-md space-y-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-7 shadow-lg sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--navy-900)] text-[var(--gold-400)]">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-lg font-extrabold text-[var(--navy-900)]">
                Khôi phục mật khẩu
              </h1>
              <p className="text-xs text-[var(--ink-600)]">Bước {forgotStep}/2</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setForgotError("");
            }}
            className="shrink-0 text-xs font-semibold text-[var(--navy-900)] hover:underline"
          >
            Quay lại đăng nhập
          </button>
        </div>

        {forgotError && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--danger-700)]/30 bg-[var(--danger-100)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger-700)]"
          >
            {forgotError}
          </div>
        )}

        {forgotStep === 1 ? (
          <form onSubmit={handleForgotStep1Submit} className="space-y-4">
            <p className="text-xs text-[var(--ink-600)]">
              Nhập email tài khoản quản trị để hệ thống kiểm tra và gửi mã xác minh 6 chữ số.
            </p>
            <div>
              <label htmlFor="forgot-admin-email" className="block text-xs font-semibold text-[var(--ink-900)]">
                Email quản trị
              </label>
              <input
                id="forgot-admin-email"
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="tenban@gmail.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={forgotLoading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--navy-900)] text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)] disabled:opacity-60"
            >
              {forgotLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{forgotLoading ? "Đang kiểm tra…" : "Gửi mã xác minh"}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgotStep2Submit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--success-700)]/25 bg-[var(--success-100)] px-3.5 py-2.5 text-xs text-[var(--success-700)]">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Đã gửi mã 6 số tới {forgotEmail}.</span>
              </div>
              <span className="font-mono font-semibold">
                {forgotExpiresLeft > 0
                  ? `Còn ${formatCountdown(forgotExpiresLeft)}`
                  : "Mã đã hết hạn"}
              </span>
            </div>

            {forgotDevOtp && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--warning-700)]/30 bg-[var(--warning-100)] px-3.5 py-2 text-xs text-[var(--warning-700)]">
                <div>
                  <span className="font-medium">Mã thử cục bộ: </span>
                  <strong className="font-mono text-base font-bold text-[var(--navy-950)]">
                    {forgotDevOtp}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => setForgotOtpCode(forgotDevOtp)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold text-[var(--navy-900)]"
                >
                  Điền nhanh mã
                </button>
              </div>
            )}

            <div>
              <label htmlFor="forgot-otp-code" className="block text-xs font-semibold text-[var(--ink-900)]">
                Mã xác minh (6 chữ số)
              </label>
              <input
                id="forgot-otp-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={forgotOtpCode}
                onChange={(e) => setForgotOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Nhập 6 chữ số"
                className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 font-mono text-sm"
              />
            </div>

            <div>
              <label htmlFor="forgot-new-password" className="block text-xs font-semibold text-[var(--ink-900)]">
                Mật khẩu mới (tối thiểu 8 ký tự)
              </label>
              <PasswordInput
                id="forgot-new-password"
                required
                minLength={8}
                autoComplete="new-password"
                value={forgotNewPassword}
                onChange={(e) => setForgotNewPassword(e.target.value)}
                className="mt-1.5 h-11 px-3.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="forgot-confirm-password" className="block text-xs font-semibold text-[var(--ink-900)]">
                Nhập lại mật khẩu mới
              </label>
              <PasswordInput
                id="forgot-confirm-password"
                required
                minLength={8}
                autoComplete="new-password"
                value={forgotConfirmPassword}
                onChange={(e) => setForgotConfirmPassword(e.target.value)}
                className="mt-1.5 h-11 px-3.5 text-sm"
              />
              {forgotMismatch && (
                <p className="mt-1 text-xs font-medium text-[var(--danger-700)]">
                  Mật khẩu nhập lại chưa khớp.
                </p>
              )}
              {forgotMatched && (
                <p className="mt-1 text-xs font-medium text-[var(--success-700)]">
                  Mật khẩu mới đã khớp.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={forgotLoading}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--gold-500)] px-4 text-sm font-bold text-[var(--navy-950)] disabled:opacity-60"
              >
                {forgotLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{forgotLoading ? "Đang xử lý…" : "Đặt lại mật khẩu"}</span>
              </button>

              <button
                type="button"
                disabled={forgotLoading || forgotCooldown > 0}
                onClick={requestForgotOtp}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 text-xs font-semibold text-[var(--ink-700)] disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{forgotCooldown > 0 ? `${forgotCooldown}s` : "Gửi lại"}</span>
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                disabled={forgotLoading}
                onClick={() => {
                  setForgotStep(1);
                  setForgotError("");
                }}
                className="whitespace-nowrap text-xs font-semibold text-[var(--ink-600)] hover:text-[var(--navy-900)]"
              >
                Quay lại bước 1
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md space-y-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-7 shadow-lg sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--navy-900)] text-[var(--gold-400)]">
          <Building2 className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-xl font-extrabold text-[var(--navy-900)]">
            {brandName ? `Đăng nhập quản trị ${brandName}` : "Đăng nhập cổng quản trị"}
          </h1>
          <p className="text-xs text-[var(--ink-600)]">Khu vực quản lý nội bộ</p>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger-700)]/30 bg-[var(--danger-100)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger-700)]"
        >
          {errorMsg}
        </div>
      )}

      <div>
        <label htmlFor="admin-email" className="block text-xs font-semibold text-[var(--ink-900)]">
          Email quản trị
        </label>
        <input
          id="admin-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tenban@gmail.com"
          className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 text-sm"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="admin-password" className="block text-xs font-semibold text-[var(--ink-900)]">
            Mật khẩu
          </label>
          <button
            type="button"
            onClick={() => {
              setForgotEmail(email);
              setForgotStep(1);
              setForgotError("");
              setMode("forgot");
            }}
            className="text-xs font-semibold text-[var(--navy-900)] hover:underline"
          >
            Quên mật khẩu?
          </button>
        </div>
        <PasswordInput
          id="admin-password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="mt-1.5 h-11 px-3.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--navy-900)] text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)] disabled:opacity-60"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Lock className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
        )}
        <span>{submitting ? "Đang xác thực…" : "Đăng nhập hệ thống"}</span>
      </button>
    </form>
  );
}
