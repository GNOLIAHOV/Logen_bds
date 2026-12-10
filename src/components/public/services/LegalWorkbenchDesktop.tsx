"use client";

import Link from "next/link";
import {
  CheckSquare,
  ChevronRight,
  RotateCcw,
  Send,
  ShieldCheck,
  Square,
  Upload,
  User,
} from "lucide-react";
import { applyBrandName } from "@/lib/format";
import type { LegalScenario, LegalStep } from "@/lib/legal-dossier-data";

export interface LegalWorkbenchConsultPayload {
  scenario: LegalScenario;
  checkedIds: string[];
  missingCount: number;
}

interface LegalWorkbenchDesktopProps {
  scenario: LegalScenario;
  currentStep: LegalStep;
  checkedIds: string[];
  readyCount: number;
  missingCount: number;
  brandName: string;
  onSelectStep: (stepNumber: number) => void;
  onNextStep: () => void;
  onToggleDoc: (docId: string) => void;
  onResetScenario: () => void;
  onRequestConsultation?: (payload: LegalWorkbenchConsultPayload) => void;
}

/**
 * Desktop 3-column interactive workbench for legal steps, document checklist, and responsibilities.
 */
export function LegalWorkbenchDesktop({
  scenario,
  currentStep,
  checkedIds,
  readyCount,
  missingCount,
  brandName,
  onSelectStep,
  onNextStep,
  onToggleDoc,
  onResetScenario,
  onRequestConsultation,
}: LegalWorkbenchDesktopProps) {
  return (
    <div className="hidden lg:grid lg:grid-cols-[265px_1fr_290px] lg:gap-6">
      {/* Left Column: Scenario Photo + Stepper 1-5 */}
      <div className="flex flex-col justify-between gap-4 border-r border-[var(--border-subtle)] pr-5">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl bg-[var(--surface-muted)]">
            <img
              src={scenario.image}
              alt={scenario.imageAlt}
              decoding="async"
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
                    onClick={() => onSelectStep(step.stepNumber)}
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
          onClick={onNextStep}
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
                onClick={onResetScenario}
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
              const usedInActiveStep = doc.stepNumbers.includes(currentStep.stepNumber);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onToggleDoc(doc.id)}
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

      {/* Right Column: Active Step Detail + CTA */}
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
  );
}
