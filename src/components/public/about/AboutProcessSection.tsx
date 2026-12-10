"use client";

import { useState } from "react";
import { Check, UserCheck } from "lucide-react";

interface ProcessStepItem {
  number: string;
  title: string;
  description: string;
  role: string;
  deliverables: string[];
  image: string;
  imageAlt: string;
}

const PROCESS_STEPS: ProcessStepItem[] = [
  {
    number: "01",
    title: "Hiểu nhu cầu và ngân sách",
    description:
      "Ghi nhận mục đích mua ở, đầu tư hay thuê, khu vực đi lại và phương án tài chính dự kiến trước khi gửi lựa chọn.",
    role: "Chuyên viên tư vấn",
    deliverables: [
      "Bản ghi nhu cầu và ngân sách",
      "Danh sách khu vực nên xem",
    ],
    image: "/images/services/workbench-consult.webp",
    imageAlt: "Chuyên viên trao đổi nhu cầu và ngân sách cùng khách hàng",
  },
  {
    number: "02",
    title: "Đi xem thực tế và đối chiếu",
    description:
      "Khảo sát nhà thực tế theo lịch hẹn, đối chiếu diện tích, hướng căn, phí quản lý và mặt bằng giá khu vực.",
    role: "Chuyên viên dẫn xem",
    deliverables: [
      "Ảnh chụp hiện trạng thực tế",
      "Bảng so sánh đơn giá theo m²",
    ],
    image: "/images/seed/project-garden-villas.webp",
    imageAlt: "Khảo sát thực tế dự án và tiện ích xung quanh",
  },
  {
    number: "03",
    title: "Rà soát hồ sơ trước khi đặt cọc",
    description:
      "Kiểm tra sổ hồng, hợp đồng mua bán, tình trạng thế chấp và rà kỹ từng điều khoản thanh toán trước khi ký cọc.",
    role: "Bộ phận pháp lý",
    deliverables: [
      "Kết quả kiểm tra sổ và thế chấp",
      "Dự thảo hợp đồng đặt cọc",
    ],
    image: "/images/services/legal-review.webp",
    imageAlt: "Kiểm tra giấy tờ pháp lý và hợp đồng đặt cọc",
  },
  {
    number: "04",
    title: "Công chứng, sang tên và bàn giao",
    description:
      "Chuẩn bị hồ sơ công chứng, nộp tờ khai thuế đúng hạn và theo sát biên nhận cho tới khi bạn nhận sổ và chìa khoá.",
    role: "Người theo hồ sơ",
    deliverables: [
      "Biên lai thuế và giấy hẹn trả sổ",
      "Biên bản bàn giao nhà và chìa khoá",
    ],
    image: "/images/services/keys-banner.webp",
    imageAlt: "Bàn giao sổ hồng và chìa khoá hoàn tất giao dịch",
  },
];

interface AboutProcessSectionProps {
  brandName: string;
}

/**
 * Interactive 4-step transaction workflow allowing visitors to click each step to switch previews.
 */
export function AboutProcessSection({ brandName }: AboutProcessSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = PROCESS_STEPS[activeIndex] ?? PROCESS_STEPS[0];

  return (
    <section className="border-y border-[var(--border-subtle)] bg-[var(--surface-card)] py-14 sm:py-20">
      <div className="container-logen">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
          Quy trình một giao dịch tại {brandName}
        </h2>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-14">
          {/* Left Column: Clickable Vertical Timeline */}
          <ol className="space-y-4">
            {PROCESS_STEPS.map((step, index) => {
              const isActive = index === activeIndex;
              return (
                <li key={step.number} className="relative flex gap-4">
                  {/* Vertical Timeline Rail */}
                  <div className="hidden flex-col items-center lg:flex" aria-hidden="true">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold transition-colors ${
                        isActive
                          ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
                          : "bg-[var(--surface-muted)] text-[var(--ink-600)]"
                      }`}
                    >
                      {index + 1}
                    </span>
                    {index < PROCESS_STEPS.length - 1 && (
                      <span
                        className={`mt-2 w-0.5 flex-1 rounded-full ${
                          isActive ? "bg-[var(--gold-500)]" : "bg-[var(--border-subtle)]"
                        }`}
                      />
                    )}
                  </div>

                  {/* Step Card (click container + semantic keyboard button) */}
                  <div
                    onClick={() => setActiveIndex(index)}
                    className={`w-full cursor-pointer rounded-2xl p-5 text-left transition-colors ${
                      isActive
                        ? "bg-[var(--surface-bg)] ring-2 ring-[var(--gold-500)]"
                        : "bg-[var(--surface-bg)]/60 hover:bg-[var(--surface-bg)]"
                    }`}
                  >
                    {/* Mobile Compact Step Photo */}
                    <div className="mb-4 overflow-hidden rounded-xl bg-[var(--surface-muted)] lg:hidden">
                      <img
                        src={step.image}
                        alt={step.imageAlt}
                        decoding="async"
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold lg:hidden ${
                            isActive
                              ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
                              : "bg-[var(--surface-muted)] text-[var(--ink-600)]"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <h3 className="font-display text-lg font-bold text-[var(--navy-900)] sm:text-xl">
                          {step.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        aria-pressed={isActive}
                        aria-label={`Bước ${step.number}: ${step.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIndex(index);
                        }}
                        className={`hidden whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition-colors lg:inline-flex ${
                          isActive
                            ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
                            : "bg-[var(--surface-muted)] text-[var(--ink-600)] hover:bg-[var(--gold-100)]"
                        }`}
                      >
                        {isActive ? "Đang xem" : `Bước ${step.number}`}
                      </button>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
                      {step.description}
                    </p>

                    <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[var(--navy-800)]">
                      <UserCheck className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                      <span>Người phụ trách: {step.role}</span>
                    </p>

                    <div className="mt-4 rounded-xl bg-[var(--surface-slate)] p-3.5">
                      <p className="text-xs font-bold text-[var(--navy-900)]">Bạn cầm về</p>
                      <ul className="mt-1.5 space-y-1">
                        {step.deliverables.map((doc) => (
                          <li
                            key={doc}
                            className="flex items-start gap-2 text-xs text-[var(--ink-700)]"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]"
                              aria-hidden="true"
                            />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Right Column: Sticky Photo Stage on Desktop */}
          <div className="hidden lg:sticky lg:top-24 lg:block">
            <div className="relative overflow-hidden rounded-3xl bg-[var(--navy-900)] shadow-lg">
              <img
                src={activeStep.image}
                alt={activeStep.imageAlt}
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <span className="absolute bottom-4 left-4 rounded-full bg-[var(--surface-card)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)] shadow-sm">
                {activeIndex + 1}/4 · {activeStep.title}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
