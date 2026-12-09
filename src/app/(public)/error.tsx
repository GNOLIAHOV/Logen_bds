"use client";

import Link from "next/link";

export default function PublicError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="flex min-h-[55svh] items-center justify-center px-5 py-16">
      <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center shadow-sm">
        <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)]">
          Không thể tải trang lúc này
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-600)]">
          Vui lòng thử tải lại trang hoặc quay về trang chủ.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Thử lại
          </button>
          <Link
            href="/"
            className="rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--navy-900)]"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </section>
  );
}
