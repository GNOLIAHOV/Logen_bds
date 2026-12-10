"use client";

import { useEffect, useState } from "react";
import { Clock, Info } from "lucide-react";
import {
  LegalWorkbenchDesktop,
  type LegalWorkbenchConsultPayload,
} from "@/components/public/services/LegalWorkbenchDesktop";
import { LegalWorkbenchMobile } from "@/components/public/services/LegalWorkbenchMobile";
import { LEGAL_SCENARIOS } from "@/lib/legal-dossier-data";

const CHECKLIST_STORAGE_KEY = "logen_legal_checklist_v1";

export type LegalConsultationRequest = LegalWorkbenchConsultPayload;

interface LegalDossierWorkbenchProps {
  initialScenarioId?: string;
  brandName?: string;
  onRequestConsultation?: (payload: LegalConsultationRequest) => void;
}

/**
 * Interactive transaction dossier workbench allowing users to inspect steps and track documents.
 */
export function LegalDossierWorkbench({
  initialScenarioId,
  brandName = "Logen",
  onRequestConsultation,
}: LegalDossierWorkbenchProps) {
  const validInitial = LEGAL_SCENARIOS.some((s) => s.id === initialScenarioId)
    ? (initialScenarioId as string)
    : LEGAL_SCENARIOS[0].id;

  const [scenarioId, setScenarioId] = useState(validInitial);
  const [activeStepNumber, setActiveStepNumber] = useState(1);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    if (initialScenarioId && LEGAL_SCENARIOS.some((s) => s.id === initialScenarioId)) {
      setScenarioId(initialScenarioId);
      setActiveStepNumber(1);
    }
  }, [initialScenarioId]);

  useEffect(() => {
    const readChecked = () => {
      try {
        const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setCheckedIds(parsed);
        } else {
          setCheckedIds([]);
        }
      } catch {
        // Ignore storage read failure
      }
    };
    readChecked();
    const onStorage = (e: StorageEvent) => {
      if (e.key === CHECKLIST_STORAGE_KEY) readChecked();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persistChecked = (next: string[]) => {
    setCheckedIds(next);
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write failure
    }
  };

  const handleSelectScenario = (nextId: string) => {
    setScenarioId(nextId);
    setActiveStepNumber(1);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tinh_huong", nextId);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  };

  const toggleDoc = (docId: string) => {
    const next = checkedIds.includes(docId)
      ? checkedIds.filter((id) => id !== docId)
      : [...checkedIds, docId];
    persistChecked(next);
  };

  const scenario =
    LEGAL_SCENARIOS.find((s) => s.id === scenarioId) || LEGAL_SCENARIOS[0];
  const currentStep =
    scenario.steps.find((st) => st.stepNumber === activeStepNumber) || scenario.steps[0];
  const scenarioDocIds = new Set(scenario.documents.map((d) => d.id));
  const readyCount = scenario.documents.filter((d) => checkedIds.includes(d.id)).length;
  const missingCount = scenario.documents.length - readyCount;

  const handleResetScenario = () => {
    const next = checkedIds.filter((id) => !scenarioDocIds.has(id));
    persistChecked(next);
  };

  const handleNextStep = () => {
    setActiveStepNumber((prev) => (prev >= scenario.steps.length ? 1 : prev + 1));
  };

  return (
    <section id="ban-ho-so" className="scroll-mt-24 space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
          Hồ sơ và các bước theo từng giao dịch
        </h2>
      </div>

      {/* Outer Deep Navy Editorial Frame */}
      <div className="rounded-3xl bg-[var(--navy-950)] p-3.5 shadow-md sm:p-6">
        {/* Top Situation Tabs */}
        <div
          className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2"
          role="tablist"
          aria-label="Tình huống giao dịch"
        >
          {LEGAL_SCENARIOS.map((s) => {
            const isSelected = s.id === scenario.id;
            return (
              <button
                key={s.id}
                id={`tab-${s.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="legal-scenario-panel"
                onClick={() => handleSelectScenario(s.id)}
                className={`flex items-center justify-center rounded-xl px-3 py-2.5 text-center text-xs font-semibold leading-snug transition-colors sm:rounded-full sm:px-4 sm:py-2 sm:text-sm ${
                  isSelected
                    ? "bg-[var(--surface-card)] text-[var(--navy-900)] shadow-sm"
                    : "bg-[var(--surface-card)]/10 text-[var(--surface-card)]/85 hover:bg-[var(--surface-card)]/15"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Context Summary Strip */}
        <div className="mt-4 flex flex-col justify-between gap-3 px-1 pb-4 lg:flex-row lg:items-center">
          <p className="text-sm leading-relaxed text-[var(--surface-card)]/85">
            {scenario.summary}
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--surface-card)]/10 px-3 py-1 text-xs font-semibold text-[var(--gold-400)]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{scenario.estimatedDuration}</span>
            </span>
            <span className="whitespace-nowrap rounded-full bg-[var(--surface-card)]/10 px-3 py-1 text-xs font-semibold text-[var(--surface-card)]">
              {scenario.steps.length} bước
            </span>
            <span className="whitespace-nowrap rounded-full bg-[var(--surface-card)]/10 px-3 py-1 text-xs font-semibold text-[var(--surface-card)]">
              {scenario.documents.length} giấy tờ
            </span>
          </div>
        </div>

        {/* Inner Crisp Card */}
        <div
          id="legal-scenario-panel"
          role="tabpanel"
          aria-labelledby={`tab-${scenario.id}`}
          className="rounded-2xl bg-[var(--surface-card)] p-4 sm:p-6"
        >
          <LegalWorkbenchDesktop
            scenario={scenario}
            currentStep={currentStep}
            checkedIds={checkedIds}
            readyCount={readyCount}
            missingCount={missingCount}
            brandName={brandName}
            onSelectStep={setActiveStepNumber}
            onNextStep={handleNextStep}
            onToggleDoc={toggleDoc}
            onResetScenario={handleResetScenario}
            onRequestConsultation={onRequestConsultation}
          />

          <LegalWorkbenchMobile
            scenario={scenario}
            currentStep={currentStep}
            checkedIds={checkedIds}
            readyCount={readyCount}
            missingCount={missingCount}
            brandName={brandName}
            onSelectStep={setActiveStepNumber}
            onToggleDoc={toggleDoc}
            onResetScenario={handleResetScenario}
            onRequestConsultation={onRequestConsultation}
          />
        </div>

        {/* Workbench Disclaimer Footer */}
        <p className="mt-3 flex items-start gap-2 px-1 text-xs text-[var(--surface-card)]/75">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Danh mục mang tính tham khảo. {brandName} sẽ rà soát lại theo hồ sơ thực tế của bạn trước khi thực hiện.
          </span>
        </p>
      </div>
    </section>
  );
}
