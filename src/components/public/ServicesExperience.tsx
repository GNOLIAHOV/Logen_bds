"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronRight,
  FileText,
  FolderCheck,
  Info,
  Layers,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { LeadForm } from "@/components/public/LeadForm";
import {
  LegalDossierWorkbench,
  type LegalConsultationRequest,
} from "@/components/public/LegalDossierWorkbench";
import { applyBrandName } from "@/lib/format";
import {
  buildLegalConsultationNote,
  CONSULTATION_PROCESS_STEPS,
  LEGAL_SERVICE_GROUPS,
} from "@/lib/legal-dossier-data";

interface ServicesExperienceProps {
  initialScenarioId?: string;
  brandName: string;
  hotline: string;
  zaloUrl: string;
  workingHours: string;
}

export function ServicesExperience({
  initialScenarioId,
  brandName,
  hotline,
  zaloUrl,
  workingHours,
}: ServicesExperienceProps) {
  const [prefillState, setPrefillState] = useState<{
    message: string;
    topic: string;
    signal: number;
  }>({
    message: "",
    topic: "Tư vấn pháp lý",
    signal: 0,
  });

  const scrollToConsultationForm = () => {
    if (typeof document !== "undefined") {
      document
        .getElementById("tu-van-phap-ly")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleRequestConsultation = ({
    scenario,
    checkedIds,
    missingCount,
  }: LegalConsultationRequest) => {
    const nextMessage = buildLegalConsultationNote(scenario, checkedIds);
    const nextTopic =
      missingCount > 0 ? "Thủ tục giấy tờ bất động sản" : "Tư vấn pháp lý";

    setPrefillState((prev) => ({
      message: nextMessage,
      topic: nextTopic,
      signal: prev.signal + 1,
    }));
    scrollToConsultationForm();
  };

  const handleSelectServiceTopic = (leadTopic: string, groupTitle: string) => {
    setPrefillState((prev) => ({
      message: `Tôi cần tư vấn nhóm dịch vụ: ${groupTitle}.`,
      topic: leadTopic,
      signal: prev.signal + 1,
    }));
    scrollToConsultationForm();
  };

  const telHref = hotline ? `tel:${hotline.replace(/[^\d+]/g, "")}` : "";
  const [groupLegal, groupNotary, groupProcedure] = LEGAL_SERVICE_GROUPS;

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Section 1: Editorial Opening Hero */}
      <section className="grid gap-8 lg:grid-cols-[1.02fr_1fr] lg:items-center lg:gap-12">
        <div className="space-y-5">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[var(--gold-600)]">
              Dịch vụ pháp lý bất động sản
            </p>
            <div className="h-0.5 w-7 bg-[var(--gold-500)]" aria-hidden="true" />
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-[1.15] text-[var(--navy-900)] sm:text-4xl lg:text-[2.75rem]">
            Pháp lý, công chứng{" "}
            <span className="text-[var(--gold-600)]">
              và giấy tờ nhà đất
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Chọn tình huống để xem hồ sơ và thứ tự từng bước.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={scrollToConsultationForm}
              className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <span>Nhận tư vấn</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href="#ban-ho-so"
              className="inline-flex whitespace-nowrap items-center gap-1.5 border-b border-[var(--gold-600)] pb-0.5 text-sm font-semibold text-[var(--navy-900)] transition-colors hover:text-[var(--gold-600)]"
            >
              <span>Xem hồ sơ giao dịch</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <p className="flex max-w-lg items-start gap-2 pt-1 text-xs leading-relaxed text-[var(--ink-600)]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink-400)]" aria-hidden="true" />
            <span>
              Nội dung trên trang mang tính tham khảo và được rà lại theo hồ sơ thực tế của từng giao dịch.
            </span>
          </p>
        </div>

        {/* Right Hero Photo + 3 Frosted Glass Anchor Bars */}
        <div className="relative overflow-hidden rounded-[24px] bg-[var(--navy-900)] shadow-lg">
          <img
            src="/images/services/hero-signing.webp"
            alt="Ký hồ sơ và rà soát giấy tờ giao dịch bất động sản"
            className="aspect-[4/3] w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy-950)]/85 via-[var(--navy-950)]/20 to-transparent"
            aria-hidden="true"
          />

          <div className="absolute inset-x-3 bottom-3 space-y-2 sm:inset-x-4 sm:bottom-4">
            <a
              href="#nhom-tu-van-phap-ly"
              className="flex items-center justify-between gap-3 rounded-xl bg-[var(--navy-950)]/80 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[var(--navy-950)]/95"
            >
              <span className="flex items-center gap-2.5">
                <Scale className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>Tư vấn pháp lý</span>
              </span>
              <ArrowDown className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
            </a>

            <a
              href="#nhom-cong-chung"
              className="flex items-center justify-between gap-3 rounded-xl bg-[var(--navy-950)]/80 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[var(--navy-950)]/95"
            >
              <span className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>Hỗ trợ công chứng</span>
              </span>
              <ArrowDown className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
            </a>

            <a
              href="#nhom-thu-tuc-giay-to"
              className="flex items-center justify-between gap-3 whitespace-nowrap rounded-xl bg-[var(--navy-950)]/80 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[var(--navy-950)]/95"
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Layers className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>Thủ tục giấy tờ</span>
              </span>
              <ArrowDown className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive 3-Column Dark-Framed Workbench */}
      <LegalDossierWorkbench
        initialScenarioId={initialScenarioId}
        brandName={brandName}
        onRequestConsultation={handleRequestConsultation}
      />

      {/* Section 3: 3 Editorial Service Groups */}
      <section className="space-y-14 sm:space-y-20">
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[var(--gold-600)]">
            Phạm vi hỗ trợ
          </p>
          <div className="h-0.5 w-7 bg-[var(--gold-500)]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl">
            Ba nhóm dịch vụ pháp lý
          </h2>
        </div>

        {/* Service Group 1: Image Left + Frosted Result Card Overlay */}
        <article
          id={groupLegal.id}
          className="scroll-mt-24 grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12"
        >
          <div className="relative overflow-hidden rounded-[24px] bg-[var(--surface-muted)]">
            <img
              src={groupLegal.image}
              alt={groupLegal.title}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="mt-3 rounded-2xl bg-[var(--surface-card)]/95 p-4 shadow-md backdrop-blur-md sm:absolute sm:right-4 sm:bottom-4 sm:mt-0 sm:max-w-xs">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--navy-900)]">
                <FolderCheck className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
                <span>Bạn nhận lại</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-700)]">
                {groupLegal.youReceive}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--navy-900)]">
                {groupLegal.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">
                {groupLegal.summary}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--gold-600)]">Khi nào bạn cần</p>
              <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
                {groupLegal.whenNeeded.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-500)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--gold-600)]">{brandName} làm</p>
              <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
                {groupLegal.brandDoes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--navy-700)]"
                      aria-hidden="true"
                    />
                    <span>{applyBrandName(item, brandName)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--gold-600)]">Bạn chuẩn bị</p>
              <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
                {groupLegal.youPrepare.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <FileText
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-500)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                handleSelectServiceTopic(groupLegal.leadTopic, groupLegal.title)
              }
              className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
            >
              <span>Nhận tư vấn</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Service Group 2: Editorial Content + Stacked Photo Collage Right */}
        <article
          id={groupNotary.id}
          className="scroll-mt-24 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-12"
        >
          <div className="order-2 space-y-6 lg:order-1">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--navy-900)]">
                {groupNotary.title}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-600)]">
                {groupNotary.summary}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[var(--gold-600)]">Khi nào bạn cần</p>
                  <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
                    {groupNotary.whenNeeded.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-500)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[var(--gold-600)]">Bạn chuẩn bị</p>
                  <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
                    {groupNotary.youPrepare.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <FileText
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-500)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleSelectServiceTopic(groupNotary.leadTopic, groupNotary.title)
                  }
                  className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
                >
                  <span>Nhận tư vấn</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[var(--gold-600)]">{brandName} làm</p>
                  <ul className="space-y-1.5 text-sm text-[var(--ink-700)]">
                    {groupNotary.brandDoes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <ShieldCheck
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--navy-700)]"
                          aria-hidden="true"
                        />
                        <span>{applyBrandName(item, brandName)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-[var(--surface-card)] p-4 shadow-sm border border-[var(--border-subtle)]">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--navy-900)]">
                    <FolderCheck className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
                    <span>Bạn nhận lại</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-700)]">
                    {groupNotary.youReceive}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 relative pb-4 sm:pb-6 lg:order-2">
            <div className="overflow-hidden rounded-[24px] bg-[var(--surface-muted)] sm:ml-6">
              <img
                src={groupNotary.image}
                alt={groupNotary.title}
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            {groupNotary.insetImage && (
              <div className="hidden overflow-hidden rounded-2xl bg-[var(--surface-card)] p-1 shadow-md sm:block sm:absolute sm:bottom-0 sm:left-0 sm:w-40">
                <img
                  src={groupNotary.insetImage}
                  alt="Chuẩn bị hồ sơ ký công chứng"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
              </div>
            )}
          </div>
        </article>

        {/* Service Group 3: Panoramic Banner + 4-Column Detail Matrix */}
        <article id={groupProcedure.id} className="scroll-mt-24 space-y-6">
          <div className="overflow-hidden rounded-[24px] bg-[var(--surface-muted)]">
            <img
              src={groupProcedure.image}
              alt={groupProcedure.title}
              className="aspect-[16/8] w-full object-cover sm:aspect-[21/7]"
            />
          </div>

          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--navy-900)]">
                {groupProcedure.title}
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--ink-600)]">
                {groupProcedure.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleSelectServiceTopic(groupProcedure.leadTopic, groupProcedure.title)
              }
              className="inline-flex w-fit shrink-0 whitespace-nowrap items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
            >
              <span>Nhận tư vấn</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[var(--gold-600)]">Khi nào bạn cần</p>
              <ul className="space-y-2 text-sm text-[var(--ink-700)]">
                {groupProcedure.whenNeeded.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-500)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[var(--gold-600)]">{brandName} làm</p>
              <ul className="space-y-2 text-sm text-[var(--ink-700)]">
                {groupProcedure.brandDoes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--navy-700)]"
                      aria-hidden="true"
                    />
                    <span>{applyBrandName(item, brandName)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[var(--gold-600)]">Bạn chuẩn bị</p>
              <ul className="space-y-2 text-sm text-[var(--ink-700)]">
                {groupProcedure.youPrepare.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <FileText
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-500)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--navy-900)]">
                <FolderCheck className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
                <span>Bạn nhận lại</span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-700)]">
                {groupProcedure.youReceive}
              </p>
            </div>
          </div>
        </article>
      </section>

      {/* Section 4: Consultation Process Card */}
      <section className="grid overflow-hidden rounded-[28px] bg-[var(--surface-card)] shadow-lg lg:grid-cols-2">
        <div className="bg-[var(--surface-muted)]">
          <img
            src="/images/services/couple-process.webp"
            alt="Khách hàng trao đổi và đối chiếu hồ sơ giao dịch"
            className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto"
          />
        </div>

        <div className="flex flex-col justify-center space-y-6 p-6 sm:p-10">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[var(--gold-600)]">Bước tiếp theo</p>
            <div className="h-0.5 w-7 bg-[var(--gold-500)]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl">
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
              onClick={scrollToConsultationForm}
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

      {/* Section 5: Direct Legal Consultation Form + Hotline Card */}
      <section className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
        <div className="space-y-5 rounded-3xl bg-gradient-to-br from-[var(--navy-950)] to-[var(--navy-800)] p-6 text-white sm:p-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--gold-400)]">
              Liên hệ bộ phận pháp lý
            </p>
            <div className="h-0.5 w-7 bg-[var(--gold-500)]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-white">
              Gửi tình huống hoặc trao đổi trực tiếp
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-[var(--surface-card)]/80">
            Mỗi giao dịch có tình trạng sổ, thế chấp hoặc đồng sở hữu khác nhau. Bạn có thể gửi biểu mẫu bên cạnh hoặc gọi trực tiếp để chuyên viên rà sơ bộ trước khi xuống tiền.
          </p>

          <div className="space-y-2.5 pt-1">
            {hotline && telHref && (
              <a
                href={telHref}
                className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface-card)]/10 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--surface-card)]/15"
              >
                <span className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                  <span>Gọi ngay {hotline}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
              </a>
            )}

            {zaloUrl && (
              <a
                href={zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 whitespace-nowrap rounded-xl bg-[var(--gold-500)] px-4 py-3 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Nhắn Zalo gửi ảnh sổ</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="space-y-1 border-t border-[var(--surface-card)]/15 pt-4 text-xs text-[var(--surface-card)]/75">
            {workingHours && <p>Giờ làm việc: {workingHours}</p>}
            <p>Bảo mật toàn bộ thông tin liên hệ và bản chụp giấy tờ khách gửi.</p>
          </div>
        </div>

        <LeadForm
          sectionId="tu-van-phap-ly"
          defaultType="LEGAL"
          defaultTopic="Tư vấn pháp lý"
          topics={[
            "Tư vấn pháp lý",
            "Hỗ trợ công chứng",
            "Thủ tục giấy tờ bất động sản",
          ]}
          sourcePath="/dich-vu"
          heading="Đặt câu hỏi trực tiếp cho bộ phận pháp lý"
          subtitle="Chọn tình huống ở bảng phía trên để tự điền sẵn giấy tờ còn thiếu, hoặc mô tả vướng mắc của bạn tại đây."
          messagePlaceholder="VD: Loại sổ hiện có, tình trạng thế chấp hoặc vướng mắc giấy tờ cần hỗ trợ…"
          prefillMessage={prefillState.message}
          prefillTopic={prefillState.topic}
          prefillSignal={prefillState.signal}
          showPreferredDate={false}
        />
      </section>
    </div>
  );
}
