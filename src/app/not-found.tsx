import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5 py-16">
      <main className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-white p-8 text-center shadow-sm">
        <p className="font-display text-sm font-bold text-[var(--gold-600)]">Lỗi 404</p>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl">
          Không tìm thấy trang bạn yêu cầu
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-600)]">
          Đường dẫn có thể đã thay đổi hoặc tin bất động sản này hiện chưa được công khai.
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
