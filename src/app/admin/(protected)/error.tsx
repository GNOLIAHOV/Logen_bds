"use client";

import Link from "next/link";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
} from "@/components/admin/AdminPageHeader";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className={`${ADMIN_CARD} mx-auto max-w-lg p-8 text-center sm:p-8`}>
      <h1 className="font-display text-xl font-semibold text-[var(--navy-900)]">
        Không thể tải dữ liệu quản trị
      </h1>
      <p className="mt-2 text-sm text-[var(--ink-600)]">
        Vui lòng thử tải lại mục này hoặc quay về trang tổng quan.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className={ADMIN_BTN_PRIMARY}
        >
          Thử lại
        </button>
        <Link href="/admin" className={ADMIN_BTN_SECONDARY}>
          Về tổng quan
        </Link>
      </div>
    </div>
  );
}
