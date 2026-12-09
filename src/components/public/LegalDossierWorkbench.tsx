"use client";

import { useEffect, useState } from "react";
import { CheckSquare, Clock, FileCheck2, Square } from "lucide-react";
import { applyBrandName } from "@/lib/format";
import { LEGAL_SCENARIOS } from "@/lib/legal-dossier-data";

const CHECKLIST_STORAGE_KEY = "logen_legal_checklist_v1";

interface LegalDossierWorkbenchProps {
  initialScenarioId?: string;
  brandName?: string;
}

export function LegalDossierWorkbench({
  initialScenarioId,
  brandName = "LOGEN",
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
        // Ignore
      }
    };
    readChecked();
    const onStorage = (e: StorageEvent) => {
      if (e.key === CHECKLIST_STORAGE_KEY) readChecked();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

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
    setCheckedIds(next);
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const scenario =
    LEGAL_SCENARIOS.find((s) => s.id === scenarioId) || LEGAL_SCENARIOS[0];
  const readyCount = scenario.documents.filter((d) =>
    checkedIds.includes(d.id),
  ).length;

  return (
    <section
      id="ban-ho-so"
      className="scroll-mt-24 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-sm sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--navy-900)]">
            Bàn hồ sơ giao dịch: chuẩn bị giấy tờ theo từng tình huống
          </h2>
          <p className="mt-1.5 text-sm text-[var(--ink-600)]">
            Chọn tình huống của bạn để xem rõ từng bước thực hiện và tự đánh dấu giấy tờ đã sẵn sàng.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-100)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)]">
          <Clock className="h-4 w-4 text-[var(--gold-600)]" aria-hidden="true" />
          <span>{scenario.estimatedDuration}</span>
        </div>
      </div>

      {/* 4 Scenario Tabs */}
      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Tình huống giao dịch">
        {LEGAL_SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === scenario.id}
            onClick={() => handleSelectScenario(s.id)}
            className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
              s.id === scenario.id
                ? "bg-[var(--navy-900)] text-white"
                : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <p className="mt-4 rounded-xl bg-[var(--surface-bg)] px-4 py-3 text-sm text-[var(--ink-700)]">
        {scenario.summary}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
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

        {/* Document Readiness Checklist */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--navy-900)]">
              <FileCheck2 className="h-5 w-5 text-[var(--gold-600)]" aria-hidden="true" />
              <span>Giấy tờ cần có</span>
            </h3>
            <span className="rounded-full bg-[var(--navy-900)] px-3 py-1 text-xs font-semibold text-white">
              Đã sẵn sàng {readyCount}/{scenario.documents.length}
            </span>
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
          <p className="text-xs text-[var(--ink-600)]">
            Trạng thái đánh dấu được lưu tự động ngay trên trình duyệt của bạn.
          </p>
        </div>
      </div>
    </section>
  );
}
