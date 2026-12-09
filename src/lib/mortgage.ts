export interface MortgageInput {
  priceMillion: number;
  loanPercent: number;
  years: number;
  annualRatePercent: number;
  method: "REDUCING" | "FIXED";
}

export interface MortgageResult {
  loanMillion: number;
  downPaymentMillion: number;
  firstMonthMillion: number;
  lastMonthMillion: number;
  averageMonthMillion: number;
  totalInterestMillion: number;
  totalPayableMillion: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateMortgage(input: MortgageInput): MortgageResult {
  const price = Number.isFinite(input.priceMillion) ? Math.max(0, input.priceMillion) : 0;
  const loanPercent = Number.isFinite(input.loanPercent)
    ? Math.min(90, Math.max(0, input.loanPercent))
    : 70;
  const years = Number.isFinite(input.years) ? Math.min(40, Math.max(1, Math.round(input.years))) : 20;
  const annualRate = Number.isFinite(input.annualRatePercent)
    ? Math.max(0, input.annualRatePercent)
    : 0;

  const loanMillion = price * (loanPercent / 100);
  const downPaymentMillion = price - loanMillion;
  const months = years * 12;
  const monthlyRate = annualRate / 100 / 12;

  if (loanMillion === 0) {
    return {
      loanMillion: 0,
      downPaymentMillion: round2(downPaymentMillion),
      firstMonthMillion: 0,
      lastMonthMillion: 0,
      averageMonthMillion: 0,
      totalInterestMillion: 0,
      totalPayableMillion: 0,
    };
  }

  if (monthlyRate === 0) {
    const monthly = loanMillion / months;
    return {
      loanMillion: round2(loanMillion),
      downPaymentMillion: round2(downPaymentMillion),
      firstMonthMillion: round2(monthly),
      lastMonthMillion: round2(monthly),
      averageMonthMillion: round2(monthly),
      totalInterestMillion: 0,
      totalPayableMillion: round2(loanMillion),
    };
  }

  if (input.method === "FIXED") {
    const factor = Math.pow(1 + monthlyRate, months);
    const monthlyPayment = (loanMillion * monthlyRate * factor) / (factor - 1);
    const totalPayable = monthlyPayment * months;
    const totalInterest = totalPayable - loanMillion;
    return {
      loanMillion: round2(loanMillion),
      downPaymentMillion: round2(downPaymentMillion),
      firstMonthMillion: round2(monthlyPayment),
      lastMonthMillion: round2(monthlyPayment),
      averageMonthMillion: round2(monthlyPayment),
      totalInterestMillion: round2(totalInterest),
      totalPayableMillion: round2(totalPayable),
    };
  }

  const principalPerMonth = loanMillion / months;
  const firstInterest = loanMillion * monthlyRate;
  const lastInterest = principalPerMonth * monthlyRate;
  const firstMonth = principalPerMonth + firstInterest;
  const lastMonth = principalPerMonth + lastInterest;
  const totalInterest = (loanMillion * monthlyRate * (months + 1)) / 2;
  const totalPayable = loanMillion + totalInterest;
  const averageMonth = totalPayable / months;

  return {
    loanMillion: round2(loanMillion),
    downPaymentMillion: round2(downPaymentMillion),
    firstMonthMillion: round2(firstMonth),
    lastMonthMillion: round2(lastMonth),
    averageMonthMillion: round2(averageMonth),
    totalInterestMillion: round2(totalInterest),
    totalPayableMillion: round2(totalPayable),
  };
}
