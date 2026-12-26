export interface KprCalculationInput {
  propertyPrice: number;
  downPaymentPercent: number;
  tenorYears: number;
  promoRateAnnual: number;
  floatingRateAnnual: number;
}

export interface UpfrontCosts {
  downPaymentAmount: number;
  estimatedBphtb: number;
  estimatedNotaryAjb: number;
  estimatedBankAdmin: number;
  totalEstimatedUpfront: number;
}

export interface KprCalculationResult {
  loanAmount: number;
  promoMonthlyPayment: number;
  floatingMonthlyPayment: number;
  upfrontCosts: UpfrontCosts;
}

/**
 * Rumus anuitas standar untuk cicilan bulanan KPR.
 */
export function calculateAnnuityMonthly(
  principal: number,
  annualRatePercent: number,
  tenorYears: number
): number {
  const totalMonths = tenorYears * 12;
  if (principal <= 0 || totalMonths <= 0) return 0;

  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate <= 0) return Math.round(principal / totalMonths);

  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return Math.round((principal * monthlyRate * factor) / (factor - 1));
}

/**
 * Estimasi biaya awal pembeli (BPHTB kasar 5% di atas NPOPTKP 80jt, notaris/AJB ~1%, biaya bank ~1% plafon).
 * Catatan: hanya simulasi awal client-side, angka final mengikuti bank & notaris.
 */
export function estimateBuyerUpfrontCosts(
  propertyPrice: number,
  downPaymentAmount: number,
  loanAmount: number
): UpfrontCosts {
  const npoptkpEstimate = 80_000_000;
  const taxableBase = Math.max(0, propertyPrice - npoptkpEstimate);
  const estimatedBphtb = Math.round(taxableBase * 0.05);
  const estimatedNotaryAjb = Math.round(propertyPrice * 0.01);
  const estimatedBankAdmin = Math.round(loanAmount * 0.01);

  return {
    downPaymentAmount: Math.round(downPaymentAmount),
    estimatedBphtb,
    estimatedNotaryAjb,
    estimatedBankAdmin,
    totalEstimatedUpfront:
      Math.round(downPaymentAmount) +
      estimatedBphtb +
      estimatedNotaryAjb +
      estimatedBankAdmin,
  };
}

export function calculateKpr(input: KprCalculationInput): KprCalculationResult {
  const safePrice = Math.max(0, input.propertyPrice);
  const safeDpPercent = Math.min(90, Math.max(5, input.downPaymentPercent));
  const safeTenor = Math.min(30, Math.max(1, input.tenorYears));

  const downPaymentAmount = Math.round((safePrice * safeDpPercent) / 100);
  const loanAmount = Math.max(0, safePrice - downPaymentAmount);

  const promoMonthlyPayment = calculateAnnuityMonthly(
    loanAmount,
    input.promoRateAnnual,
    safeTenor
  );
  const floatingMonthlyPayment = calculateAnnuityMonthly(
    loanAmount,
    input.floatingRateAnnual,
    safeTenor
  );

  const upfrontCosts = estimateBuyerUpfrontCosts(
    safePrice,
    downPaymentAmount,
    loanAmount
  );

  return {
    loanAmount,
    promoMonthlyPayment,
    floatingMonthlyPayment,
    upfrontCosts,
  };
}

export interface DsrCheckResult {
  ratioPercent: number;
  status: "AMAN" | "PERLU_DISESUAIKAN";
  label: string;
  description: string;
  maxRecommendedMonthly: number;
}

/**
 * Cek cepat rasio cicilan terhadap penghasilan bulanan (client-side only, tidak disimpan).
 * Batas aman umum perbankan: <= 35% penghasilan bersih bulanan.
 */
export function checkDsrRatio(params: {
  monthlyIncome: number;
  existingInstallments: number;
  estimatedNewInstallment: number;
}): DsrCheckResult {
  const income = Math.max(0, params.monthlyIncome);
  const totalDebt =
    Math.max(0, params.existingInstallments) +
    Math.max(0, params.estimatedNewInstallment);

  if (income <= 0) {
    return {
      ratioPercent: 0,
      status: "PERLU_DISESUAIKAN",
      label: "Isi penghasilan terlebih dahulu",
      description: "Masukkan estimasi penghasilan bulanan untuk melihat kesiapan cicilan.",
      maxRecommendedMonthly: 0,
    };
  }

  const ratioPercent = Number(((totalDebt / income) * 100).toFixed(1));
  const maxRecommendedMonthly = Math.round(income * 0.35);

  if (ratioPercent <= 35) {
    return {
      ratioPercent,
      status: "AMAN",
      label: "Aman",
      description:
        "Total cicilan berada di kisaran sehat (maksimal 35% dari penghasilan bulanan).",
      maxRecommendedMonthly,
    };
  }

  return {
    ratioPercent,
    status: "PERLU_DISESUAIKAN",
    label: "Perlu Disesuaikan",
    description:
      "Total cicilan melewati 35% penghasilan. Pertimbangkan menambah DP, memperpanjang tenor, atau melihat opsi harga lebih ringan.",
    maxRecommendedMonthly,
  };
}
