"use client";

import { useEffect, useState } from "react";
import { formatPriceMillion } from "@/lib/format";

interface PriceMillionInputProps {
  valueMillion: number | null;
  transactionType?: "BUY" | "RENT" | string;
  label?: string;
  onChange: (nextMillion: number | null) => void;
}

function initialUnit(
  valueMillion: number | null,
  transactionType?: string,
): "TY" | "TRIEU" {
  if (transactionType === "RENT") return "TRIEU";
  if (valueMillion !== null && valueMillion > 0 && valueMillion < 1000) return "TRIEU";
  return "TY";
}

function formatInputFromMillion(
  valueMillion: number | null,
  unit: "TY" | "TRIEU",
): string {
  if (valueMillion === null || !Number.isFinite(valueMillion) || valueMillion <= 0) {
    return "";
  }
  const scaled = unit === "TY" ? valueMillion / 1000 : valueMillion;
  return String(Math.round(scaled * 10000) / 10000);
}

export function PriceMillionInput({
  valueMillion,
  transactionType = "BUY",
  label = "Mức giá",
  onChange,
}: PriceMillionInputProps) {
  const [unit, setUnit] = useState<"TY" | "TRIEU">(() =>
    initialUnit(valueMillion, transactionType),
  );
  const [negotiable, setNegotiable] = useState(
    valueMillion === null || valueMillion <= 0,
  );
  const [rawInput, setRawInput] = useState(() =>
    formatInputFromMillion(valueMillion, initialUnit(valueMillion, transactionType)),
  );

  useEffect(() => {
    const nextUnit = initialUnit(valueMillion, transactionType);
    setUnit(nextUnit);
    setNegotiable(valueMillion === null || valueMillion <= 0);
    setRawInput(formatInputFromMillion(valueMillion, nextUnit));
  }, [valueMillion, transactionType]);

  const handleUnitSwitch = (target: "TY" | "TRIEU") => {
    if (target === unit) return;
    setUnit(target);
    if (negotiable || !rawInput.trim()) return;
    const currentMillion = unit === "TY" ? Number(rawInput) * 1000 : Number(rawInput);
    if (Number.isFinite(currentMillion) && currentMillion > 0) {
      setRawInput(formatInputFromMillion(currentMillion, target));
    }
  };

  const handleInputChange = (val: string) => {
    setRawInput(val);
    if (!val.trim()) {
      onChange(null);
      return;
    }
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) {
      onChange(null);
      return;
    }
    setNegotiable(false);
    const million = unit === "TY" ? num * 1000 : num;
    onChange(Math.round(million * 100) / 100);
  };

  const toggleNegotiable = (checked: boolean) => {
    setNegotiable(checked);
    if (checked) {
      onChange(null);
    } else if (rawInput.trim()) {
      const num = Number(rawInput);
      if (Number.isFinite(num) && num > 0) {
        onChange(unit === "TY" ? num * 1000 : num);
      }
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[var(--ink-900)]">
          {label} ({unit === "TY" ? "Tỷ VNĐ" : "Triệu VNĐ"})
        </label>
        <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => handleUnitSwitch("TRIEU")}
            className={`rounded px-2 py-0.5 ${
              unit === "TRIEU" ? "bg-[var(--navy-900)] text-white" : "text-[var(--ink-600)]"
            }`}
          >
            Triệu
          </button>
          <button
            type="button"
            onClick={() => handleUnitSwitch("TY")}
            className={`rounded px-2 py-0.5 ${
              unit === "TY" ? "bg-[var(--navy-900)] text-white" : "text-[var(--ink-600)]"
            }`}
          >
            Tỷ
          </button>
        </div>
      </div>

      <input
        type="number"
        min={0}
        step="0.05"
        disabled={negotiable}
        value={negotiable ? "" : rawInput}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder={unit === "TY" ? "Ví dụ: 5.85" : "Ví dụ: 18"}
        className="h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm disabled:bg-[var(--surface-muted)]"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <label className="inline-flex items-center gap-1.5 text-[var(--ink-700)]">
          <input
            type="checkbox"
            checked={negotiable}
            onChange={(e) => toggleNegotiable(e.target.checked)}
            className="h-3.5 w-3.5"
          />
          <span>Để giá thỏa thuận</span>
        </label>
        <span className="font-semibold text-[var(--navy-900)]">
          Hiển thị trên web: {formatPriceMillion(negotiable ? null : valueMillion, transactionType)}
        </span>
      </div>
    </div>
  );
}
