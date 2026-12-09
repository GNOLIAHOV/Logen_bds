import { describe, it, expect } from "vitest";
import { calculateMortgage } from "@/lib/mortgage";

describe("calculateMortgage", () => {
  it("calculates FIXED (trả góp đều) mortgage accurately", () => {
    const res = calculateMortgage({
      priceMillion: 5000,
      loanPercent: 70,
      years: 20,
      annualRatePercent: 8.5,
      method: "FIXED",
    });

    expect(res.loanMillion).toBe(3500);
    expect(res.downPaymentMillion).toBe(1500);
    expect(res.firstMonthMillion).toBeCloseTo(30.37, 1);
    expect(res.lastMonthMillion).toBeCloseTo(res.firstMonthMillion, 2);
    expect(res.totalPayableMillion).toBeGreaterThan(res.loanMillion);
    expect(res.totalInterestMillion).toBeCloseTo(res.totalPayableMillion - res.loanMillion, 1);
  });

  it("calculates REDUCING (dư nợ giảm dần) with firstMonth > lastMonth", () => {
    const res = calculateMortgage({
      priceMillion: 4000,
      loanPercent: 70,
      years: 10,
      annualRatePercent: 9,
      method: "REDUCING",
    });

    expect(res.loanMillion).toBe(2800);
    expect(res.firstMonthMillion).toBeGreaterThan(res.lastMonthMillion);
    expect(res.averageMonthMillion).toBeGreaterThan(res.lastMonthMillion);
    expect(res.averageMonthMillion).toBeLessThan(res.firstMonthMillion);
  });

  it("handles 0% interest rate without NaN or Infinity", () => {
    const res = calculateMortgage({
      priceMillion: 2400,
      loanPercent: 50,
      years: 10,
      annualRatePercent: 0,
      method: "FIXED",
    });

    expect(res.loanMillion).toBe(1200);
    expect(res.firstMonthMillion).toBe(10);
    expect(res.totalInterestMillion).toBe(0);
    expect(Number.isFinite(res.firstMonthMillion)).toBe(true);
  });
});
