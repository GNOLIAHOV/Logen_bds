"use client";

import Link from "next/link";
import { CheckCircle2, Copy, Phone } from "lucide-react";
import { toast } from "sonner";

interface SubmissionSuccessCardProps {
  brandName: string;
  submissionCode: string;
  title: string;
  trackingPath: string;
  hotline: string;
  zaloUrl: string;
}

/**
 * Confirmation card rendered after an owner submission succeeds on /dang-tin.
 */
export function SubmissionSuccessCard({
  brandName,
  submissionCode,
  title,
  trackingPath,
  hotline,
  zaloUrl,
}: SubmissionSuccessCardProps) {
  return (
    <div className="rounded-3xl bg-[var(--surface-card)] p-6 shadow-md sm:p-10">
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-100)] text-[var(--success-700)]">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-display text-2xl font-semibold text-[var(--navy-900)]">
          Đã tiếp nhận hồ sơ đăng tin của bạn
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-600)]">
          Mã hồ sơ tiếp nhận:{" "}
          <strong className="rounded-lg bg-[var(--gold-100)] px-2.5 py-1 text-[var(--navy-900)]">
            {submissionCode}
          </strong>
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-700)]">
          Tin <strong>{title}</strong> đang chờ kiểm duyệt. Nếu cần bổ sung ảnh hoặc thông tin, {brandName} sẽ gửi phản hồi theo liên kết bên dưới.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-[var(--surface-bg)] p-3.5 text-xs">
          <span className="font-semibold text-[var(--ink-700)]">
            Liên kết theo dõi & bổ sung:
          </span>
          <Link
            href={trackingPath}
            className="whitespace-nowrap font-bold text-[var(--navy-900)] underline"
          >
            Mở trang theo dõi hồ sơ
          </Link>
          <button
            type="button"
            onClick={() => {
              const url = `${window.location.origin}${trackingPath}`;
              navigator.clipboard.writeText(url);
              toast.success("Đã sao chép liên kết theo dõi hồ sơ.");
            }}
            className="inline-flex whitespace-nowrap items-center gap-1 rounded-lg bg-[var(--surface-card)] px-2.5 py-1 font-semibold text-[var(--navy-900)] shadow-sm"
          >
            <Copy className="h-3 w-3" aria-hidden="true" />
            <span>Sao chép liên kết</span>
          </button>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={trackingPath}
            className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)]"
          >
            <span>Theo dõi & bổ sung tin</span>
          </Link>
          <a
            href={`tel:${hotline.replace(/\s+/g, "")}`}
            className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Phone className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            <span>Gọi hotline: {hotline}</span>
          </a>
          <a
            href={zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--surface-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--navy-900)]"
          >
            <span>Nhắn Zalo bổ sung gấp</span>
          </a>
          <Link
            href="/san-pham"
            className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--surface-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--navy-900)]"
          >
            <span>Xem sản phẩm đang mở</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
