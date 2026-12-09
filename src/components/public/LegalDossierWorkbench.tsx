"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Clock,
  FileCheck2,
  MessageCircle,
  Phone,
  RotateCcw,
  Send,
  Square,
  Upload,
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
  hotline?: string;
  zaloUrl?: string;
  workingHours?: string;
  onRequestConsultation?: (payload: LegalConsultationRequest) => void;
}

export function LegalDossierWorkbench({
  initialScenarioId,
  brandName = "LOGEN",
  hotline,
  zaloUrl,
  workingHours,
  onRequestConsultation,
}: LegalDossierWorkbenchProps) {
  const validInitial = LEGAL_SCENARIOS.some((s) => s.id === initialScenarioId)
    ? (initialScenarioId as string)
    : LEGAL_SCENARIOS[0].id;

  const [scenarioId, setScenarioId] = useState(validInitial);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    if (initialScenarioId && LEGAL_SCENARIOS.some((s) => s.id === initialScenarioId)) {
      setScenarioId(initialScenarioId);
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
  const scenarioDocIds = new Set(scenario.documents.map((d) => d.id));
  const readyCount = scenario.documents.filter((d) => checkedIds.includes(d.id)).length;
  const missingCount = scenario.documents.length - readyCount;

  const handleResetScenario = () => {
    const next = checkedIds.filter((id) => !scenarioDocIds.has(id));
    persistChecked(next);
  };

  const telHref = hotline ? `tel:${hotline.replace(/[^\d+]/g, "")}` : "";

  return (
    <section
      id="ban-ho-so"
      className="scroll-mt-24 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-sm sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--navy-900)]">
            Hướng dẫn hồ sơ & quy trình giao dịch
          </h2>
          <p className="mt-1.5 text-sm text-[var(--ink-600)]">
            Chọn tình huống của bạn để xem rõ từng bước thực hiện và đánh dấu giấy tờ đã sẵn sàng.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--gold-100)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)]">
          <Clock className="h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
          <span>{scenario.estimatedDuration}</span>
        </div>
      </div>

      {/* 4 Scenario Tabs */}
      <div
        className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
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
              className={`flex items-center justify-center rounded-xl px-3 py-2.5 text-center text-xs font-semibold leading-snug transition-colors sm:rounded-full sm:px-4 sm:text-left sm:text-sm ${
                isSelected
                  ? "bg-[var(--navy-900)] text-white"
                  : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      <div
        id="legal-scenario-panel"
        role="tabpanel"
        aria-labelledby={`tab-${scenario.id}`}
      >
        <p className="mt-4 rounded-xl bg-[var(--surface-bg)] px-4 py-3 text-sm text-[var(--ink-700)]">
          {scenario.summary}
        </p>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          {/* 5-step process */}
          <div className="space-y-4">
            <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
              5 bước triển khai (phân rõ phần việc)
            </h3>
            <div className="space-y-3">
              {scenario.steps.map((step) => (
                <div
                  key={step.stepNumber}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)]/60 p-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--navy-900)] text-xs font-bold text-[var(--gold-400)]">
                      {step.stepNumber}
                    </span>
                    <h4 className="font-display text-base font-bold text-[var(--navy-900)]">
                      {step.title}
                    </h4>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-[var(--surface-card)] p-3 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--ink-900)]">Bạn làm</p>
                      <p className="mt-1 text-[var(--ink-600)]">
                        {applyBrandName(step.youDo, brandName)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--gold-500)]/30 bg-[var(--gold-100)]/35 p-3 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--navy-900)]">{brandName} làm thay</p>
                      <p className="mt-1 text-[var(--ink-700)]">
                        {applyBrandName(step.logenDoes, brandName)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Document Readiness Checklist & Direct Actions */}
          <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--navy-900)]">
                <FileCheck2 className="h-5 w-5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
                <span>Giấy tờ cần có</span>
              </h3>
              <div className="flex items-center gap-2">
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
                <span className="whitespace-nowrap rounded-full bg-[var(--navy-900)] px-3 py-1 text-xs font-semibold text-white">
                  Đã sẵn sàng {readyCount}/{scenario.documents.length}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {scenario.documents.map((doc) => {
                const checked = checkedIds.includes(doc.id);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => toggleDoc(doc.id)}
                    aria-pressed={checked}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                      checked
                        ? "border-[var(--success-700)]/40 bg-[var(--success-100)]/40"
                        : "border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-bg)]"
                    }`}
                  >
                    {checked ? (
                      <CheckSquare
                        className="mt-0.5 h-5 w-5 shrink-0 text-[var(--success-700)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink-400)]"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[var(--ink-900)]">
                        {applyBrandName(doc.name, brandName)}
                      </p>
                      <p className="mt-1 text-xs text-[var(--ink-600)]">
                        {applyBrandName(doc.note, brandName)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {doc.stepNumbers.map((sn) => (
                          <span
                            key={sn}
                            className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-700)]"
                          >
                            Dùng ở bước {sn}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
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
                  className="inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-xl bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)]"
                >
                  <Send className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
                  <span>Gửi hồ sơ này để tư vấn</span>
                </button>
              )}

              {scenario.id === "sell-property" && (
                <Link
                  href="/dang-tin"
                  className="inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-xl border border-[var(--navy-900)] bg-[var(--surface-card)] px-4 py-2.5 text-sm font-semibold text-[var(--navy-900)] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Đăng tin bán tài sản</span>
                </Link>
              )}

              {(hotline || zaloUrl) && (
                <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex flex-wrap gap-2">
                    {hotline && telHref && (
                      <a
                        href={telHref}
                        className="inline-flex flex-1 whitespace-nowrap items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--surface-muted)]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                        <span>Gọi {hotline}</span>
                      </a>
                    )}
                    {zaloUrl && (
                      <a
                        href={zaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 whitespace-nowrap items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--surface-muted)]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                        <span>Nhắn Zalo</span>
                      </a>
                    )}
                  </div>
                  {workingHours && (
                    <p className="text-center text-xs text-[var(--ink-600)]">{workingHours}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
