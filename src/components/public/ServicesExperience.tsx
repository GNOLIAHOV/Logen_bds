"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronRight,
  FileText,
  Info,
  Layers,
  MessageCircle,
  Phone,
  Scale,
} from "lucide-react";
import { LeadForm } from "@/components/public/LeadForm";
import {
  LegalDossierWorkbench,
  type LegalConsultationRequest,
} from "@/components/public/LegalDossierWorkbench";
import { ServiceGroupsSection } from "@/components/public/services/ServiceGroupsSection";
import { ServiceProcessCard } from "@/components/public/services/ServiceProcessCard";
import { buildLegalConsultationNote } from "@/lib/legal-dossier-data";

interface ServicesExperienceProps {
  initialScenarioId?: string;
  brandName: string;
  hotline: string;
  zaloUrl: string;
  workingHours: string;
}

/**
 * Full public /dich-vu experience composing hero, legal dossier workbench,
 * three service groups, consultation steps, and direct lead submission.
 */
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
        ?.scrollIntoView({ block: "start" });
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

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Section 1: Editorial Opening Hero */}
      <section className="grid gap-8 lg:grid-cols-[1.02fr_1fr] lg:items-center lg:gap-12">
        <div className="space-y-5">
          <h1 className="font-display text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--navy-900)] sm:text-4xl lg:text-[2.75rem]">
            Pháp lý, công chứng{" "}
            <span className="text-[var(--gold-600)]">và giấy tờ</span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Tra cứu giấy tờ cần có; {brandName} lo phần thủ tục.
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

          <p className="flex items-start gap-2 text-xs text-[var(--ink-600)]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <span>Nội dung mang tính tham khảo và được rà lại theo hồ sơ thực tế.</span>
          </p>
        </div>

        {/* Right Hero Photo + 3 Quick Anchor Bars */}
        <div className="relative overflow-hidden rounded-3xl bg-[var(--navy-900)] shadow-md">
          <img
            src="/images/services/hero-signing.webp"
            alt="Ký hồ sơ và rà soát giấy tờ giao dịch bất động sản"
            fetchPriority="high"
            decoding="async"
            className="aspect-[4/3] w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy-950)]/85 via-[var(--navy-950)]/20 to-transparent"
            aria-hidden="true"
          />

          <div className="absolute inset-x-3 bottom-3 space-y-2 sm:inset-x-4 sm:bottom-4">
            <a
              href="#nhom-tu-van-phap-ly"
              className="flex items-center justify-between gap-3 whitespace-nowrap rounded-xl bg-[var(--navy-950)]/85 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-950)]"
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Scale className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>Tư vấn pháp lý</span>
              </span>
              <ArrowDown className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
            </a>

            <a
              href="#nhom-cong-chung"
              className="flex items-center justify-between gap-3 whitespace-nowrap rounded-xl bg-[var(--navy-950)]/85 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-950)]"
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <FileText className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>Hỗ trợ công chứng</span>
              </span>
              <ArrowDown className="h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
            </a>

            <a
              href="#nhom-thu-tuc-giay-to"
              className="flex items-center justify-between gap-3 whitespace-nowrap rounded-xl bg-[var(--navy-950)]/85 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-950)]"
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
      <ServiceGroupsSection
        brandName={brandName}
        onSelectServiceTopic={handleSelectServiceTopic}
      />

      {/* Section 4: Consultation Process Card */}
      <ServiceProcessCard
        brandName={brandName}
        onScrollToConsultationForm={scrollToConsultationForm}
      />

      {/* Section 5: Direct Legal Consultation Form + Hotline Card */}
      <section className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
        <div className="space-y-5 rounded-3xl bg-[var(--navy-950)] p-6 text-white sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">
              Gửi tình huống hoặc{" "}
              <span className="text-[var(--gold-400)]">trao đổi trực tiếp</span>
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-[var(--surface-card)]/80">
            Gửi biểu mẫu bên cạnh hoặc gọi trực tiếp để chuyên viên rà sơ bộ trước khi đặt cọc.
          </p>

          <div className="space-y-2.5 pt-1">
            {hotline && telHref && (
              <a
                href={telHref}
                className="flex items-center justify-between gap-3 whitespace-nowrap rounded-xl bg-[var(--surface-card)]/10 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--surface-card)]/15"
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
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
                <span className="flex items-center gap-2.5 whitespace-nowrap">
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
