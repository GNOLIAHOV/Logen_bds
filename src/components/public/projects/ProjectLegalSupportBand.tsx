import Link from "next/link";
import { ChevronRight, FileCheck2, FileText, Layers, ShieldCheck } from "lucide-react";

const PROJECT_LEGAL_ITEMS = [
  {
    num: "01",
    title: "Tư vấn pháp lý",
    desc: "Đọc giấy tờ dự án, hợp đồng đặt cọc và mua bán, chỉ rõ điểm cần lưu ý trước khi chuyển tiền.",
    href: "/dich-vu#nhom-tu-van-phap-ly",
    icon: ShieldCheck,
  },
  {
    num: "02",
    title: "Hỗ trợ công chứng",
    desc: "Lập danh sách giấy tờ, đặt lịch công chứng và chuẩn bị hồ sơ theo đúng từng giao dịch.",
    href: "/dich-vu#nhom-cong-chung",
    icon: FileText,
  },
  {
    num: "03",
    title: "Thủ tục giấy tờ",
    desc: "Theo hồ sơ tại cơ quan thuế và văn phòng đăng ký đất đai cho tới khi ra sổ đúng tên bạn.",
    href: "/dich-vu#nhom-thu-tuc-giay-to",
    icon: Layers,
  },
];

interface ProjectLegalSupportBandProps {
  brandName: string;
}

/**
 * Editorial legal assistance showcase displayed below the projects catalog.
 */
export function ProjectLegalSupportBand({ brandName }: ProjectLegalSupportBandProps) {
  return (
    <section className="pt-8">
      <div className="grid items-center gap-8 rounded-3xl bg-[var(--surface-card)] p-4 shadow-md sm:p-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
        <div className="overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
          <img
            src="/images/services/legal-review.webp"
            alt={`Rà soát hồ sơ pháp lý dự án tại ${brandName}`}
            decoding="async"
            className="aspect-[4/3] h-full w-full object-cover lg:aspect-[4/5]"
          />
        </div>

        <div className="space-y-6 px-2 py-2 sm:px-4">
          <div>
            <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
              Hỗ trợ pháp lý khi mua dự án
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
              Từ hợp đồng đặt cọc, mua bán đến công chứng và cấp sổ, {brandName} chuẩn bị trọn quy trình.
            </p>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {PROJECT_LEGAL_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.num} className="flex items-start gap-4 py-4">
                  <span className="font-display text-xs font-bold text-[var(--gold-600)] pt-1">
                    {item.num}
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-bg)] text-[var(--navy-900)]">
                    <Icon className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-600)] sm:text-sm">
                      {item.desc}
                    </p>
                    <Link
                      href={item.href}
                      className="mt-2 inline-flex whitespace-nowrap items-center gap-1 text-xs font-semibold text-[var(--gold-600)] hover:text-[var(--navy-900)]"
                    >
                      <span>Xem dịch vụ</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/dich-vu#tu-van-phap-ly"
              className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              <span>Nhận tư vấn pháp lý</span>
            </Link>
            <Link
              href="/dich-vu"
              className="inline-flex whitespace-nowrap items-center border-b border-[var(--navy-900)] pb-0.5 text-sm font-semibold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
            >
              Tất cả dịch vụ pháp lý
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
