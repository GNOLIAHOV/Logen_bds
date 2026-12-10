import Link from "next/link";
import {
  ArrowDown,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  FileText,
  PhoneCall,
  Search,
  Send,
} from "lucide-react";
import { SUBMISSION_WORKFLOW_STEPS } from "@/lib/submission-data";

interface SubmissionHeroSectionProps {
  brandName: string;
}

const STEP_ICONS = [Send, PhoneCall, FileText, CheckCircle2] as const;

/**
 * Band 1 of /dang-tin: Editorial hero with docked 4-step workflow strip.
 */
export function SubmissionHeroSection({ brandName }: SubmissionHeroSectionProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] text-white shadow-lg">
      <img
        src="/images/seed/listing-townhouse.webp"
        alt="Gửi tin bán và cho thuê bất động sản"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover opacity-50"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--hero-full-scrim)" }}
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-8 p-6 sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-5">
            <div className="space-y-3">
              <h1 className="font-display text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-white sm:text-5xl">
                Đăng tin nhà đất{" "}
                <span className="text-[var(--gold-400)]">qua kiểm duyệt</span>
              </h1>
              <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                Chủ nhà gửi hồ sơ, {brandName} xác minh trước khi đăng.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#gui-tin"
                className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
              >
                <span>Điền thông tin tài sản</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#chuan-bi"
                className="inline-flex whitespace-nowrap items-center rounded-full bg-[var(--navy-900)]/90 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
              >
                Cần chuẩn bị gì
              </a>
            </div>
          </div>

          <div className="w-full max-w-sm shrink-0 rounded-2xl bg-[var(--navy-900)]/95 p-5 shadow-md lg:w-[320px]">
            <p className="text-xs font-semibold text-[var(--gold-400)]">Đã gửi tin trước đó?</p>
            <p className="mt-1 text-xs leading-relaxed text-white/80">
              Xem tiến độ duyệt hoặc bổ sung ảnh, giấy tờ.
            </p>
            <Link
              href="/tra-cuu-tin"
              className="mt-4 inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[var(--surface-card)] px-4 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <Search className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
              <span>Tra cứu & bổ sung hồ sơ</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Docked Folder-Tab Strip: Đường đi của một tin */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-t-2xl bg-[var(--navy-900)]/95 px-4 py-2 text-xs font-semibold text-[var(--gold-400)]">
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <span>Đường đi của một tin</span>
          </div>

          <div className="grid gap-3 rounded-b-2xl rounded-tr-2xl bg-[var(--navy-900)]/90 p-3 sm:grid-cols-2 lg:grid-cols-4">
            {SUBMISSION_WORKFLOW_STEPS.map((step, idx) => {
              const Icon = STEP_ICONS[idx % STEP_ICONS.length];
              return (
                <div
                  key={step.num}
                  className={`rounded-2xl p-4 ${
                    step.isUserStep
                      ? "bg-[var(--surface-card)] text-[var(--navy-900)] shadow-sm"
                      : "bg-[var(--navy-950)]/75 text-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Icon
                      className={`h-4 w-4 ${
                        step.isUserStep ? "text-[var(--gold-600)]" : "text-[var(--gold-400)]"
                      }`}
                      aria-hidden="true"
                    />
                    {step.isUserStep && (
                      <span className="rounded-full bg-[var(--gold-100)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--navy-900)]">
                        Bước của bạn
                      </span>
                    )}
                  </div>
                  <h2
                    className={`mt-3 font-display text-sm font-bold ${
                      step.isUserStep ? "text-[var(--navy-900)]" : "text-white"
                    }`}
                  >
                    {step.title}
                  </h2>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      step.isUserStep ? "text-[var(--ink-600)]" : "text-white/75"
                    }`}
                  >
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
