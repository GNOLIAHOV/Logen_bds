"use client";

import Link from "next/link";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center">
      <h1 className="font-display text-xl font-bold text-[var(--navy-900)]">
        Không thể tải dữ liệu quản trị
      </h1>
      <p className="mt-2 text-sm text-[var(--ink-600)]">
        Vui lòng thử tải lại mục này hoặc quay về trang tổng quan.
      </p>
      <div className="mt-5 flex justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-xl bg-[var(--navy-900)] px-4 py-2 text-sm font-semibold text-white"
        >
          Thử lại
        </button>
        <Link
          href="/admin"
          className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-semibold text-[var(--ink-700)]"
        >
          Về tổng quan
        </Link>
      </div>
    </div>
  );
}
