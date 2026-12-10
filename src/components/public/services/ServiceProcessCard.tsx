"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronRight, Paperclip } from "lucide-react";
import { applyBrandName } from "@/lib/format";
import { CONSULTATION_PROCESS_STEPS } from "@/lib/legal-dossier-data";

interface ServiceProcessCardProps {
  brandName: string;
  onScrollToConsultationForm: () => void;
}

/**
 * Three-step legal consultation intake card displayed below the service groups.
 */
export function ServiceProcessCard({
  brandName,
  onScrollToConsultationForm,
}: ServiceProcessCardProps) {
  return (
    <section className="grid overflow-hidden rounded-3xl bg-[var(--surface-card)] shadow-md lg:grid-cols-2">
      <div className="relative bg-[var(--surface-muted)]">
        <img
          src="/images/services/couple-process.webp"
          alt="Khách hàng trao đổi và đối chiếu hồ sơ giao dịch"
          decoding="async"
          className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto"
        />
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--navy-950)]/85 px-4 py-2 text-xs font-semibold text-white shadow-sm">
            <Paperclip className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
            <span>Mang theo giấy tờ bạn đang có</span>
          </span>
        </div>
      </div>

      <div className="flex flex-col justify-center space-y-6 p-6 sm:p-10">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
            Quy trình nhận tư vấn pháp lý
          </h2>
        </div>

        <div className="relative space-y-6 pl-10">
          <div
            className="absolute top-3 bottom-3 left-3.5 w-px bg-[var(--gold-400)]/60"
            aria-hidden="true"
          />
          {CONSULTATION_PROCESS_STEPS.map((step) => (
            <div key={step.stepNumber} className="relative">
              <span className="absolute top-0 -left-10 flex h-7 w-7 items-center justify-center rounded-full border border-[var(--gold-400)] bg-[var(--surface-card)] text-xs font-bold text-[var(--navy-900)]">
                {step.stepNumber}
              </span>
              <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                {applyBrandName(step.title, brandName)}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-600)]">
                {applyBrandName(step.description, brandName)}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            type="button"
            onClick={onScrollToConsultationForm}
            className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
          >
            <span>Nhận tư vấn</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            href="/tin-tuc"
            className="inline-flex whitespace-nowrap items-center gap-1 border-b border-[var(--navy-900)] pb-0.5 text-sm font-semibold text-[var(--navy-900)] transition-colors hover:text-[var(--gold-600)]"
          >
            <span>Đọc về pháp lý và thủ tục</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
