"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";

interface AdminLoginFormProps {
  nextPath?: string;
  brandName?: string;
}

export function AdminLoginForm({ nextPath = "/admin", brandName = "" }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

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
          placeholder="quan-tri@tenmien.vn"
          className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="admin-password" className="block text-xs font-semibold text-[var(--ink-900)]">
          Mật khẩu
        </label>
        <input
          id="admin-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 text-sm"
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
