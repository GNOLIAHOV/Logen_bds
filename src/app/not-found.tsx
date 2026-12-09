import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getSiteSettings } from "@/lib/site-settings";

export default async function NotFoundPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader brandName={settings.brandName} />
      <main id="main-content" className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center shadow-sm">
          <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl">
            Không tìm thấy trang
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-600)]">
            Đường dẫn không tồn tại hoặc nội dung hiện chưa công khai.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Về trang chủ
            </Link>
            <Link
              href="/san-pham"
              className="rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--navy-900)]"
            >
              Xem sản phẩm đang mở
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
