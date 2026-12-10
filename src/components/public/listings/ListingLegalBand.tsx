import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { getListingLegalChecks } from "@/lib/listing-filter";

interface ListingLegalBandProps {
  transactionType: string;
  legalStatus: string;
}

/**
 * Dark navy legal verification dossier band for /san-pham/[slug].
 */
export function ListingLegalBand({ transactionType, legalStatus }: ListingLegalBandProps) {
  const checks = getListingLegalChecks(transactionType, legalStatus);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] p-6 text-white shadow-lg sm:p-10">
      <img
        src="/images/services/legal-review.webp"
        alt="Kiểm tra hồ sơ pháp lý bất động sản"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--navy-950)] via-[var(--navy-950)]/90 to-[var(--navy-950)]/80"
        aria-hidden="true"
      />

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
        <div className="space-y-4">
          <p className="text-xs font-semibold text-[var(--gold-400)]">Tình trạng giấy tờ</p>
          <h2 className="font-display text-2xl font-semibold leading-snug tracking-[-0.025em] text-white sm:text-3xl">
            {legalStatus}
          </h2>
          <p className="text-sm text-white/75">
            Người mua vẫn nên đối chiếu bản gốc trước khi đặt cọc.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#dat-lich-xem"
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <span>Nhận tư vấn</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <Link
              href="/dich-vu"
              className="inline-flex whitespace-nowrap items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-[var(--gold-400)]"
            >
              <span>Xem dịch vụ pháp lý</span>
              <ChevronRight className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold text-white/75">
            Hạng mục đã kiểm tra trước khi đăng
          </p>
          <ul className="space-y-2.5">
            {checks.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-2xl bg-[var(--navy-900)]/85 px-4 py-3 text-sm text-white/90 shadow-sm"
              >
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
