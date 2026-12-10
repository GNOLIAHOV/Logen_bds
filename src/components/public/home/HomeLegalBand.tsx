"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronRight, FileCheck2, Scale, ShieldCheck } from "lucide-react";
import { RevealOnScroll, RevealWords } from "@/components/public/home/HomeMotionPrimitives";

const LEGAL_QUICK_LINKS = [
  {
    href: "/dich-vu#ban-ho-so",
    title: "Tra cứu hồ sơ theo tình huống",
    subtitle: "Chọn đúng loại giao dịch để xem giấy tờ cần có.",
    icon: FileCheck2,
  },
  {
    href: "/dich-vu#cong-chung",
    title: "Công chứng & thủ tục sang tên",
    subtitle: "Dự thảo hợp đồng, kê khai thuế và theo dõi biên nhận.",
    icon: Scale,
  },
  {
    href: "/dang-tin",
    title: "Gửi tin bán, cho thuê kiểm duyệt",
    subtitle: "Đối chiếu sổ và giữ kín số điện thoại chính chủ.",
    icon: ShieldCheck,
  },
];

/**
 * Container-width rounded dark legal consultation band with frosted interactive rows.
 */
export function HomeLegalBand() {
  return (
    <section className="bg-[var(--surface-bg)] pb-16 sm:pb-24">
      <div className="container-logen">
        <div className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
          <img
            src="/images/services/notary-desk.webp"
            alt="Rà soát hồ sơ công chứng và sang tên bất động sản"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div
            className="absolute inset-0"
            style={{ background: "var(--hero-full-scrim)" }}
            aria-hidden="true"
          />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.08fr_1fr]">
            <div className="space-y-5">
              <RevealWords
                text="Công chứng, sang tên và kiểm tra pháp lý"
                as="h2"
                accentWordCount={4}
                accentClassName="text-[var(--gold-400)]"
                className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-4xl"
              />
              <RevealOnScroll delayMs={100}>
                <p className="max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
                  Đối chiếu sổ hồng, dự thảo hợp đồng và theo sát hồ sơ sang tên.
                </p>
              </RevealOnScroll>
              <RevealOnScroll delayMs={180} className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/dich-vu#tu-van-phap-ly"
                  className="lgn-btn-sheen inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)]"
                >
                  <span>Nhận tư vấn</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/dang-tin"
                  className="lgn-btn-sheen inline-flex whitespace-nowrap items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
                >
                  <span>Gửi tin đăng</span>
                </Link>
              </RevealOnScroll>
            </div>

            <div className="space-y-3.5">
              {LEGAL_QUICK_LINKS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <RevealOnScroll key={item.href} delayMs={idx * 90}>
                    <Link
                      href={item.href}
                      className="lgn-glass-row flex items-center justify-between gap-4 rounded-2xl px-5 py-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-500)]/15 text-[var(--gold-400)]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-display text-base font-bold text-white">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-white/75">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                    </Link>
                  </RevealOnScroll>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
