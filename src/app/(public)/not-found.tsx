import Link from "next/link";

export default function PublicNotFoundPage() {
  return (
    <section className="flex min-h-[60svh] items-center justify-center px-5 py-16">
      <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center shadow-sm">
        <h1 className="font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl">
          Không tìm thấy nội dung
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-600)]">
          Tin hoặc trang này hiện chưa công khai.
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
    </section>
  );
}
