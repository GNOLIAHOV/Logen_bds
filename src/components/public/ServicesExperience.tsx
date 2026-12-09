"use client";

import { useState } from "react";
import { LeadForm } from "@/components/public/LeadForm";
import {
  LegalDossierWorkbench,
  type LegalConsultationRequest,
} from "@/components/public/LegalDossierWorkbench";
import { buildLegalConsultationNote } from "@/lib/legal-dossier-data";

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

    if (typeof document !== "undefined") {
      document
        .getElementById("tu-van-phap-ly")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="space-y-12">
      <LegalDossierWorkbench
        initialScenarioId={initialScenarioId}
        brandName={brandName}
        hotline={hotline}
        zaloUrl={zaloUrl}
        workingHours={workingHours}
        onRequestConsultation={handleRequestConsultation}
      />

      <div className="mx-auto max-w-3xl">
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
          subtitle="Mô tả ngắn gọn tình huống giấy tờ của bạn để được tư vấn bước xử lý phù hợp."
          messagePlaceholder="VD: Loại sổ hiện có, tình trạng thế chấp hoặc vướng mắc giấy tờ cần hỗ trợ…"
          prefillMessage={prefillState.message}
          prefillTopic={prefillState.topic}
          prefillSignal={prefillState.signal}
          showPreferredDate={false}
        />
      </div>
    </div>
  );
}
