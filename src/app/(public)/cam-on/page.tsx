import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đã tiếp nhận yêu cầu",
};

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const code = typeof sp.code === "string" ? sp.code : "";

  return (
    <div className="py-16 sm:py-24">
      <div className="container-logen">
        <div className="mx-auto max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-100)] text-[var(--success-700)]">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl">
            Cảm ơn bạn đã gửi yêu cầu
          </h1>
          {code && (
            <p className="mt-3 text-sm text-[var(--ink-700)]">
              Mã theo dõi yêu cầu:{" "}
              <strong className="rounded-lg bg-[var(--gold-100)] px-2.5 py-1 text-[var(--navy-900)]">
                {code}
              </strong>
            </p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-600)]">
            Thông tin của bạn đã được lưu vào hệ thống của {settings.brandName}. Chuyên viên sẽ chủ động gọi lại xác nhận nhu cầu và hẹn lịch trao đổi sớm nhất.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a
              href={`tel:${settings.hotline.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Phone className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
              <span>Gọi hotline: {settings.hotline}</span>
            </a>
            <a
              href={settings.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--navy-900)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Nhắn Zalo ngay</span>
            </a>
            <Link
              href="/san-pham"
              className="inline-flex items-center rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)]"
            >
              Tiếp tục xem sản phẩm
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
