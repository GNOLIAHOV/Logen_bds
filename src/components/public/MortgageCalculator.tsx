"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { formatPriceMillion } from "@/lib/format";
import { calculateMortgage } from "@/lib/mortgage";

interface MortgageCalculatorProps {
  defaultPriceMillion?: number | null;
  title?: string;
}

export function MortgageCalculator({
  defaultPriceMillion,
  title = "Ước tính vay ngân hàng & trả góp",
}: MortgageCalculatorProps) {
  const initialPrice =
    defaultPriceMillion && defaultPriceMillion > 0 ? defaultPriceMillion : 5000;
  const [priceMillion, setPriceMillion] = useState(initialPrice);
  const [loanPercent, setLoanPercent] = useState(70);
  const [years, setYears] = useState(20);
  const [annualRatePercent, setAnnualRatePercent] = useState(8.5);
  const [method, setMethod] = useState<"REDUCING" | "FIXED">("REDUCING");

  const result = calculateMortgage({
    priceMillion,
    loanPercent,
    years,
    annualRatePercent,
    method,
  });

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--gold-100)] text-[var(--navy-900)]">
          <Calculator className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">{title}</h2>
          <p className="text-xs text-[var(--ink-600)]">
            Công cụ tạm tính dòng tiền dự kiến trước khi trao đổi với ngân hàng
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label
              htmlFor="calc-price"
              className="flex items-center justify-between text-sm font-medium text-[var(--ink-900)]"
            >
              <span>Giá trị tài sản (triệu VNĐ)</span>
              <span className="font-bold text-[var(--navy-900)]">
                {formatPriceMillion(priceMillion, "BUY")}
              </span>
            </label>
            <input
              id="calc-price"
              type="number"
              min={500}
              step={50}
              value={priceMillion}
              onChange={(e) => setPriceMillion(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm font-medium text-[var(--ink-900)]">
              <label htmlFor="calc-loan-pct">Tỷ lệ vay ngân hàng</label>
              <span className="font-bold text-[var(--navy-900)]">{loanPercent}%</span>
            </div>
            <input
              id="calc-loan-pct"
              type="range"
              min={10}
              max={80}
              step={5}
              value={loanPercent}
              onChange={(e) => setLoanPercent(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--navy-900)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="calc-years"
                className="block text-sm font-medium text-[var(--ink-900)]"
              >
                Thời hạn (năm)
              </label>
              <input
                id="calc-years"
                type="number"
                min={5}
                max={35}
                value={years}
                onChange={(e) => setYears(Math.min(35, Math.max(1, Number(e.target.value) || 1)))}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="calc-rate"
                className="block text-sm font-medium text-[var(--ink-900)]"
              >
                Lãi suất (%/năm)
              </label>
              <input
                id="calc-rate"
                type="number"
                min={0}
                max={25}
                step={0.1}
                value={annualRatePercent}
                onChange={(e) =>
                  setAnnualRatePercent(Math.max(0, Number(e.target.value) || 0))
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMethod("REDUCING")}
              className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                method === "REDUCING"
                  ? "border-[var(--navy-900)] bg-[var(--navy-900)] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[var(--ink-700)]"
              }`}
            >
              Dư nợ giảm dần
            </button>
            <button
              type="button"
              onClick={() => setMethod("FIXED")}
              className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                method === "FIXED"
                  ? "border-[var(--navy-900)] bg-[var(--navy-900)] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[var(--ink-700)]"
              }`}
            >
              Trả góp đều
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-[var(--navy-950)] p-5 text-white">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-sm">
              <span className="text-white/75">Vốn tự có ban đầu</span>
              <span className="font-bold text-[var(--gold-400)]">
                {formatPriceMillion(result.downPaymentMillion, "BUY")}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-sm">
              <span className="text-white/75">Số tiền vay dự kiến</span>
              <span className="font-bold">{formatPriceMillion(result.loanMillion, "BUY")}</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-sm">
              <span className="text-white/75">
                {method === "REDUCING" ? "Trả tháng đầu tiên" : "Trả hàng tháng"}
              </span>
              <span className="font-display text-lg font-bold text-[var(--gold-400)]">
                {result.firstMonthMillion.toLocaleString("vi-VN")} triệu/tháng
              </span>
            </div>
            {method === "REDUCING" && (
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-sm">
                <span className="text-white/75">Trả tháng cuối cùng</span>
                <span className="font-semibold">
                  {result.lastMonthMillion.toLocaleString("vi-VN")} triệu/tháng
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/75">Tổng tiền lãi dự kiến</span>
              <span className="font-semibold">
                {formatPriceMillion(result.totalInterestMillion, "BUY")}
              </span>
            </div>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-white/60">
            Số liệu mang tính tham khảo. Mức lãi suất thực tế phụ thuộc vào gói vay và hồ sơ tín dụng tại từng ngân hàng.
          </p>
        </div>
      </div>
    </section>
  );
}
