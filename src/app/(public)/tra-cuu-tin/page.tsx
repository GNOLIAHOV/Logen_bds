import type { Metadata } from "next";
import Link from "next/link";
import { SubmissionTrackerClient } from "@/components/public/SubmissionTrackerClient";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tra cứu & bổ sung tin đăng",
  description:
    "Kiểm tra tình trạng kiểm duyệt, xem các mục cần bổ sung và cập nhật hồ sơ bất động sản không cần tài khoản.",
};

export default async function TrackSubmissionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const initialCode = typeof sp.ma === "string" ? sp.ma : "";
  const initialToken = typeof sp.token === "string" ? sp.token : "";

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
              Tra cứu và bổ sung tin đăng
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
              Chủ nhà theo dõi tiến độ duyệt và tự chỉnh sửa các điểm chưa đạt theo phản hồi kiểm duyệt mà không cần tạo tài khoản.
            </p>
          </div>
          <Link
            href="/dang-tin"
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--gold-100)]"
          >
            Gửi tin đăng mới
          </Link>
        </div>

        <SubmissionTrackerClient
          initialCode={initialCode}
          initialToken={initialToken}
          regions={settings.regions}
          brandName={settings.brandName}
          hotline={settings.hotline}
          zaloUrl={settings.zaloUrl}
        />
      </div>
    </div>
  );
}
