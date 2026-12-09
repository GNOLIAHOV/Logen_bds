import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70svh] items-center justify-center px-5 py-16">
      <main className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-white p-8 text-center shadow-sm">
        <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl">
          Không tìm thấy trang
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-600)]">
          Đường dẫn không tồn tại hoặc đã thay đổi.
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
      </main>
    </div>
  );
}
