import Link from "next/link";
import { ChevronRight } from "lucide-react";

/**
 * Dual dark editorial banner connecting /tin-tuc readers to /dich-vu and /san-pham.
 */
export function NewsCrossPromoBand() {
  return (
    <section className="grid overflow-hidden rounded-3xl bg-[var(--navy-950)] text-white shadow-lg md:grid-cols-2 md:divide-x md:divide-white/15">
      <div className="relative flex min-h-[260px] flex-col justify-between p-6 sm:p-10">
        <img
          src="/images/services/legal-review.webp"
          alt="Dịch vụ pháp lý và thủ tục nhà đất"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy-950)] via-[var(--navy-950)]/80 to-[var(--navy-950)]/65"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-2">
          <p className="text-xs font-semibold text-[var(--gold-400)]">Dịch vụ pháp lý</p>
          <h2 className="font-display text-2xl font-semibold leading-snug text-white">
            Công chứng, sang tên và thủ tục giấy tờ
          </h2>
          <p className="text-sm text-white/75">
            Tra cứu hồ sơ cần có theo từng giao dịch thực tế.
          </p>
        </div>

        <div className="relative z-10 pt-6">
          <Link
            href="/dich-vu"
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
          >
            <span>Xem dịch vụ</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="relative flex min-h-[260px] flex-col justify-between p-6 sm:p-10">
        <img
          src="/images/seed/listing-apt-living.webp"
          alt="Sản phẩm căn hộ và nhà đất đang mở"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy-950)] via-[var(--navy-950)]/80 to-[var(--navy-950)]/65"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-2">
          <p className="text-xs font-semibold text-[var(--gold-400)]">Sản phẩm</p>
          <h2 className="font-display text-2xl font-semibold leading-snug text-white">
            Căn hộ, nhà đất đang bán và cho thuê
          </h2>
          <p className="text-sm text-white/75">
            Lọc theo khu vực, loại hình, mức giá và tình trạng sổ.
          </p>
        </div>

        <div className="relative z-10 pt-6">
          <Link
            href="/san-pham"
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--navy-800)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-700)]"
          >
            <span>Xem sản phẩm</span>
            <ChevronRight className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
