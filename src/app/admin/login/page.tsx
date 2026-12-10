import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getAdminSession } from "@/lib/auth";
import { sanitizeAdminNextPath } from "@/lib/constants";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng nhập Quản trị",
};

const ADMIN_CAPABILITIES = [
  "Kiểm duyệt tin đăng và đối chiếu hồ sơ pháp lý.",
  "Cập nhật dự án, sản phẩm, tin tức và khách liên hệ.",
  "Bảo vệ tài khoản qua xác minh 2 bước OTP.",
];

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [admin, settings, sp] = await Promise.all([
    getAdminSession(),
    getSiteSettings(),
    searchParams,
  ]);
  if (admin) {
    redirect("/admin");
  }

  const nextPath = sanitizeAdminNextPath(typeof sp.next === "string" ? sp.next : null);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--surface-bg)] px-4 py-10">
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl bg-[var(--surface-card)] shadow-lg lg:grid lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[var(--navy-950)] p-9 text-white lg:flex">
          <img
            src="/images/seed/hero-tower.webp"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: "var(--hero-full-scrim)" }}
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-6">
            <BrandLogo brandName={settings.brandName} tone="dark" size="lg" />
            <div className="space-y-2.5 pt-2">
              <h2 className="font-display text-2xl font-semibold leading-snug tracking-[-0.025em] text-white">
                Cổng quản trị nội bộ
              </h2>
              <p className="text-sm leading-relaxed text-white/75">
                Nơi duyệt tin chủ nhà, cập nhật danh mục và xử lý yêu cầu tư vấn.
              </p>
            </div>

            <ul className="space-y-3 pt-2 text-sm text-white/85">
              {ADMIN_CAPABILITIES.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 pt-8">
            <Link
              href="/"
              className="inline-flex whitespace-nowrap items-center gap-1.5 text-xs font-semibold text-white/80 transition-colors hover:text-[var(--gold-400)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quay lại trang công khai</span>
            </Link>
          </div>
        </aside>

        <div className="p-6 sm:p-10">
          <AdminLoginForm nextPath={nextPath} brandName={settings.brandName} />
        </div>
      </div>
    </main>
  );
}
