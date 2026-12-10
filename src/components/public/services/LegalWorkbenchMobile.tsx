"use client";

import Link from "next/link";
import { CheckSquare, ChevronDown, RotateCcw, Send, Square, Upload } from "lucide-react";
import { applyBrandName } from "@/lib/format";
import type { LegalScenario, LegalStep } from "@/lib/legal-dossier-data";
import type { LegalWorkbenchConsultPayload } from "./LegalWorkbenchDesktop";

interface LegalWorkbenchMobileProps {
  scenario: LegalScenario;
  currentStep: LegalStep;
  checkedIds: string[];
  readyCount: number;
  missingCount: number;
  brandName: string;
  onSelectStep: (stepNumber: number) => void;
  onToggleDoc: (docId: string) => void;
  onResetScenario: () => void;
  onRequestConsultation?: (payload: LegalWorkbenchConsultPayload) => void;
}

/**
 * Mobile accordion steps and document checklist inside the legal workbench (<lg).
 */
export function LegalWorkbenchMobile({
  scenario,
  currentStep,
  checkedIds,
  readyCount,
  missingCount,
  brandName,
  onSelectStep,
  onToggleDoc,
  onResetScenario,
  onRequestConsultation,
}: LegalWorkbenchMobileProps) {
  return (
    <div className="space-y-6 lg:hidden">
      <div className="overflow-hidden rounded-xl bg-[var(--surface-muted)]">
        <img
          src={scenario.image}
          alt={scenario.imageAlt}
          decoding="async"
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
                onClick={() => onSelectStep(step.stepNumber)}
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
                  className={`h-4 w-4 shrink-0 text-[var(--ink-600)] ${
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
              onClick={onResetScenario}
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
            const usedInActiveStep = doc.stepNumbers.includes(currentStep.stepNumber);
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => onToggleDoc(doc.id)}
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
  );
}
