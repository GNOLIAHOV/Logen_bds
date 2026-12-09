"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  Info,
  RotateCcw,
  Send,
  ShieldCheck,
  Square,
  Upload,
  User,
} from "lucide-react";
import { applyBrandName } from "@/lib/format";
import { LEGAL_SCENARIOS, type LegalScenario } from "@/lib/legal-dossier-data";

const CHECKLIST_STORAGE_KEY = "logen_legal_checklist_v1";

export interface LegalConsultationRequest {
  scenario: LegalScenario;
  checkedIds: string[];
  missingCount: number;
}

interface LegalDossierWorkbenchProps {
  initialScenarioId?: string;
  brandName?: string;
  onRequestConsultation?: (payload: LegalConsultationRequest) => void;
}

export function LegalDossierWorkbench({
  initialScenarioId,
  brandName = "LOGEN",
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
        <h2 className="font-display text-2xl font-extrabold text-[var(--navy-900)] sm:text-3xl">
          Hồ sơ và các bước theo từng giao dịch
        </h2>
      </div>

      {/* Outer Deep Navy Editorial Frame */}
      <div className="rounded-3xl bg-[var(--navy-950)] p-3.5 shadow-sm sm:p-6">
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
          <div className="flex flex-wrap items-center gap-2 shrink-0">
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
          {/* Desktop 3-Column Interactive Layout */}
          <div className="hidden lg:grid lg:grid-cols-[265px_1fr_290px] lg:gap-6">
            {/* Left Column: Photo + Stepper 1-5 */}
            <div className="flex flex-col justify-between gap-4 border-r border-[var(--border-subtle)] pr-5">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-xl bg-[var(--surface-muted)]">
                  <img
                    src="/images/services/workbench-consult.webp"
                    alt="Chuyên viên rà soát hồ sơ pháp lý cùng khách hàng"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[var(--ink-600)]">
                    Các bước thực hiện
                  </p>
                  <div className="space-y-1.5">
                    {scenario.steps.map((step) => {
                      const isActive = step.stepNumber === currentStep.stepNumber;
                      return (
                        <button
                          key={step.stepNumber}
                          type="button"
                          onClick={() => setActiveStepNumber(step.stepNumber)}
                          aria-pressed={isActive}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                            isActive
                              ? "bg-[var(--surface-slate)] font-semibold text-[var(--navy-900)]"
                              : "font-medium text-[var(--ink-700)] hover:bg-[var(--surface-bg)]"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              isActive
                                ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
                                : "bg-[var(--surface-muted)] text-[var(--ink-600)]"
                            }`}
                          >
                            {step.stepNumber}
                          </span>
                          <span className="line-clamp-2 leading-snug">{step.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex w-fit whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-4 py-2 text-xs font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
              >
                <span>Bước tiếp theo</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Center Column: Cross-Linked Document Checklist */}
            <div className="flex flex-col justify-between gap-4 border-r border-[var(--border-subtle)] pr-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
                    Giấy tờ cần chuẩn bị
                  </h3>
                  {readyCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetScenario}
                      aria-label="Đặt lại danh sách giấy tờ đã đánh dấu"
                      className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-1 text-xs font-medium text-[var(--ink-700)] hover:bg-[var(--surface-muted)]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Đặt lại</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {scenario.documents.map((doc) => {
                    const checked = checkedIds.includes(doc.id);
                    const usedInActiveStep = doc.stepNumbers.includes(
                      currentStep.stepNumber,
                    );
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => toggleDoc(doc.id)}
                        aria-pressed={checked}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                          usedInActiveStep
                            ? "border-[var(--gold-500)]/60 bg-[var(--gold-100)]/75"
                            : checked
                              ? "border-[var(--success-700)]/35 bg-[var(--success-100)]/35"
                              : "border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-bg)]"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {checked ? (
                            <CheckSquare
                              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success-700)]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Square
                              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-400)]"
                              aria-hidden="true"
                            />
                          )}
                          <div>
                            <p className="text-sm font-semibold text-[var(--ink-900)]">
                              {applyBrandName(doc.name, brandName)}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--ink-600)]">
                              {applyBrandName(doc.note, brandName)}
                            </p>
                            {usedInActiveStep && (
                              <p className="mt-1.5 text-xs font-semibold text-[var(--warning-700)]">
                                ↳ Dùng ở bước {currentStep.stepNumber}
                              </p>
                            )}
                          </div>
                        </div>

                        <span
                          className={`shrink-0 whitespace-nowrap text-xs font-semibold ${
                            checked ? "text-[var(--success-700)]" : "text-[var(--ink-400)]"
                          }`}
                        >
                          Đã có
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[var(--surface-muted)] px-4 py-2.5 text-xs">
                <span className="font-medium text-[var(--ink-700)]">Bạn đã đánh dấu</span>
                <strong className="font-bold text-[var(--navy-900)]">
                  Đã sẵn sàng {readyCount}/{scenario.documents.length} giấy tờ
                </strong>
              </div>
            </div>

            {/* Right Column: Active Step Detail ("Ở bước này") + CTA */}
            <div className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[var(--gold-600)]">
                  Ở bước này · {currentStep.stepNumber}/{scenario.steps.length}
                </p>
                <h4 className="font-display text-lg font-bold leading-snug text-[var(--navy-900)]">
                  {currentStep.title}
                </h4>

                <div className="rounded-xl bg-[var(--surface-slate)] p-3.5 text-xs leading-relaxed">
                  <p className="flex items-center gap-1.5 font-bold text-[var(--navy-900)]">
                    <User className="h-3.5 w-3.5 text-[var(--ink-600)]" aria-hidden="true" />
                    <span>Bạn làm</span>
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[var(--ink-700)]">
                    {currentStep.youDoPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-600)]"
                          aria-hidden="true"
                        />
                        <span>{applyBrandName(pt, brandName)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-[var(--gold-100)]/75 p-3.5 text-xs leading-relaxed">
                  <p className="flex items-center gap-1.5 font-bold text-[var(--navy-900)]">
                    <ShieldCheck
                      className="h-3.5 w-3.5 text-[var(--gold-600)]"
                      aria-hidden="true"
                    />
                    <span>{brandName} làm thay</span>
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[var(--ink-700)]">
                    {currentStep.logenDoesPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-600)]"
                          aria-hidden="true"
                        />
                        <span>{applyBrandName(pt, brandName)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-2">
                {onRequestConsultation && (
                  <button
                    type="button"
                    onClick={() =>
                      onRequestConsultation({
                        scenario,
                        checkedIds,
                        missingCount,
                      })
                    }
                    className="inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
                  >
                    <Send className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
                    <span>Gửi hồ sơ này để tư vấn</span>
                  </button>
                )}

                {scenario.id === "sell-property" && (
                  <Link
                    href="/dang-tin"
                    className="inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-full border border-[var(--navy-900)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)] transition-colors hover:bg-[var(--surface-bg)]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Đăng tin bán tài sản</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Accordion + Checklist Layout (<lg) */}
          <div className="space-y-6 lg:hidden">
            <div className="overflow-hidden rounded-xl bg-[var(--surface-muted)]">
              <img
                src="/images/services/workbench-consult.webp"
                alt="Chuyên viên rà soát hồ sơ pháp lý cùng khách hàng"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="space-y-2.5">
              <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                5 bước triển khai
              </h3>
              {scenario.steps.map((step) => {
                const isExpanded = step.stepNumber === currentStep.stepNumber;
                return (
                  <div
                    key={step.stepNumber}
                    className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)]"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setActiveStepNumber(step.stepNumber)}
                      className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isExpanded
                              ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
                              : "bg-[var(--navy-900)] text-white"
                          }`}
                        >
                          {step.stepNumber}
                        </span>
                        <span className="text-sm font-semibold text-[var(--navy-900)]">
                          {step.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--ink-600)] transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isExpanded && (
                      <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 text-xs leading-relaxed">
                        <div className="rounded-lg bg-[var(--surface-slate)] p-3">
                          <p className="font-bold text-[var(--navy-900)]">Bạn làm</p>
                          <ul className="mt-1.5 space-y-1 text-[var(--ink-700)]">
                            {step.youDoPoints.map((pt) => (
                              <li key={pt} className="flex items-start gap-2">
                                <span
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-600)]"
                                  aria-hidden="true"
                                />
                                <span>{applyBrandName(pt, brandName)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-lg bg-[var(--gold-100)]/75 p-3">
                          <p className="font-bold text-[var(--navy-900)]">
                            {brandName} làm thay
                          </p>
                          <ul className="mt-1.5 space-y-1 text-[var(--ink-700)]">
                            {step.logenDoesPoints.map((pt) => (
                              <li key={pt} className="flex items-start gap-2">
                                <span
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold-600)]"
                                  aria-hidden="true"
                                />
                                <span>{applyBrandName(pt, brandName)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
                  Tất cả giấy tờ ({readyCount}/{scenario.documents.length})
                </h3>
                {readyCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetScenario}
                    aria-label="Đặt lại danh sách giấy tờ đã đánh dấu"
                    className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-1 text-xs font-medium text-[var(--ink-700)]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Đặt lại</span>
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {scenario.documents.map((doc) => {
                  const checked = checkedIds.includes(doc.id);
                  const usedInActiveStep = doc.stepNumbers.includes(
                    currentStep.stepNumber,
                  );
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => toggleDoc(doc.id)}
                      aria-pressed={checked}
                      className={`flex w-full items-start gap-2.5 rounded-xl border p-3.5 text-left transition-colors ${
                        usedInActiveStep
                          ? "border-[var(--gold-500)]/60 bg-[var(--gold-100)]/75"
                          : checked
                            ? "border-[var(--success-700)]/35 bg-[var(--success-100)]/35"
                            : "border-[var(--border-subtle)] bg-[var(--surface-card)]"
                      }`}
                    >
                      {checked ? (
                        <CheckSquare
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success-700)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-400)]"
                          aria-hidden="true"
                        />
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-[var(--ink-900)]">
                          {applyBrandName(doc.name, brandName)}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--ink-600)]">
                          {applyBrandName(doc.note, brandName)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {onRequestConsultation && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestConsultation({
                      scenario,
                      checkedIds,
                      missingCount,
                    })
                  }
                  className="inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[var(--navy-900)] px-4 py-3 text-sm font-semibold text-white"
                >
                  <Send className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
                  <span>Gửi hồ sơ này để tư vấn</span>
                </button>
              )}

              {scenario.id === "sell-property" && (
                <Link
                  href="/dang-tin"
                  className="inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-full border border-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-[var(--navy-900)]"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Đăng tin bán tài sản</span>
                </Link>
              )}
            </div>
          </div>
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
