"use client";

import { useMemo, useState } from "react";
import { Calculator, CheckCircle2, AlertCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatRupiah } from "@/lib/format";
import { calculateKpr, checkDsrRatio } from "@/lib/kpr";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

const DP_PRESETS = [10, 20, 30] as const;

export function KprCalculator({ initialPrice }: { initialPrice: number }) {
  const [price, setPrice] = useState(initialPrice);
  const [dpPercent, setDpPercent] = useState(20);
  const [tenorYears, setTenorYears] = useState(15);
  const [promoRate, setPromoRate] = useState(5.5);
  const [floatingRate, setFloatingRate] = useState(10.5);

  // Client-side only readiness check (tidak disimpan ke server)
  const [showDsrCheck, setShowDsrCheck] = useState(false);
  const [monthlyIncome, setMonthlyIncome] = useState(20_000_000);
  const [existingInstallments, setExistingInstallments] = useState(0);

  const result = useMemo(
    () =>
      calculateKpr({
        propertyPrice: price,
        downPaymentPercent: dpPercent,
        tenorYears,
        promoRateAnnual: promoRate,
        floatingRateAnnual: floatingRate,
      }),
    [price, dpPercent, tenorYears, promoRate, floatingRate]
  );

  const dsr = useMemo(
    () =>
      checkDsrRatio({
        monthlyIncome,
        existingInstallments,
        estimatedNewInstallment: result.promoMonthlyPayment,
      }),
    [monthlyIncome, existingInstallments, result.promoMonthlyPayment]
  );

  return (
    <section
      id="kalkulator-kpr"
      className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-7"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-lg bg-[#2F5D50]/10 text-[#2F5D50]">
          <Calculator className="size-4.5" />
        </span>
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#1F2421] sm:text-2xl">
            Simulasi KPR & Estimasi Biaya Awal
          </h2>
          <p className="text-xs text-[#5C635E]">
            Bandingkan cicilan masa promo vs setelah bunga floating.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Inputs */}
        <div className="space-y-5 lg:col-span-6">
          <div className="space-y-1.5">
            <Label htmlFor="kpr-price" className="text-sm font-semibold text-[#1F2421]">
              Harga Rumah (Rp)
            </Label>
            <Input
              id="kpr-price"
              type="number"
              step={10000000}
              value={price}
              onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
              className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="kpr-dp" className="text-sm font-semibold text-[#1F2421]">
                Uang Muka (DP)
              </Label>
              <span className="tabular-nums-strict text-sm font-semibold text-[#2F5D50]">
                {dpPercent}% ({formatRupiah(result.upfrontCosts.downPaymentAmount)})
              </span>
            </div>
            <div className="flex gap-2">
              {DP_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setDpPercent(pct)}
                  className={cn(
                    "tabular-nums-strict h-9 flex-1 rounded-lg border text-sm font-medium transition-colors",
                    dpPercent === pct
                      ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                      : "border-[#E6E2D8] bg-[#F7F5F0] text-[#1F2421] hover:border-[#2F5D50]/50"
                  )}
                >
                  {pct}%
                </button>
              ))}
            </div>
            <input
              id="kpr-dp"
              type="range"
              min={10}
              max={60}
              step={5}
              value={dpPercent}
              onChange={(e) => setDpPercent(Number(e.target.value))}
              className="w-full accent-[#2F5D50]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="kpr-tenor" className="text-sm font-semibold text-[#1F2421]">
                Tenor Pinjaman
              </Label>
              <span className="tabular-nums-strict text-sm font-semibold text-[#1F2421]">
                {tenorYears} tahun
              </span>
            </div>
            <input
              id="kpr-tenor"
              type="range"
              min={5}
              max={25}
              step={1}
              value={tenorYears}
              onChange={(e) => setTenorYears(Number(e.target.value))}
              className="w-full accent-[#2F5D50]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="kpr-promo" className="text-xs font-semibold text-[#5C635E]">
                Bunga Promo (% / thn)
              </Label>
              <Input
                id="kpr-promo"
                type="number"
                step={0.1}
                value={promoRate}
                onChange={(e) =>
                  setPromoRate(Math.max(0, Number(e.target.value)))
                }
                className="tabular-nums-strict h-10 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="kpr-floating" className="text-xs font-semibold text-[#5C635E]">
                Estimasi Floating (% / thn)
              </Label>
              <Input
                id="kpr-floating"
                type="number"
                step={0.1}
                value={floatingRate}
                onChange={(e) =>
                  setFloatingRate(Math.max(0, Number(e.target.value)))
                }
                className="tabular-nums-strict h-10 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
          </div>
        </div>

        {/* Outputs */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E6E2D8] bg-[#F7F5F0] p-4 sm:p-5 lg:col-span-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-white p-3.5">
              <p className="text-xs font-medium text-[#5C635E]">
                Cicilan Masa Promo ({promoRate}%)
              </p>
              <p className="tabular-nums-strict mt-1 text-xl font-bold text-[#2F5D50]">
                {formatRupiah(result.promoMonthlyPayment)}
                <span className="text-xs font-normal text-[#5C635E]">/bln</span>
              </p>
            </div>
            <div className="rounded-lg bg-white p-3.5">
              <p className="text-xs font-medium text-[#5C635E]">
                Estimasi Floating ({floatingRate}%)
              </p>
              <p className="tabular-nums-strict mt-1 text-xl font-bold text-[#1F2421]">
                {formatRupiah(result.floatingMonthlyPayment)}
                <span className="text-xs font-normal text-[#5C635E]">/bln</span>
              </p>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#E6E2D8] pt-3 text-sm">
            <p className="text-xs font-semibold text-[#5C635E]">
              Perkiraan Dana Awal Pembeli
            </p>
            <div className="flex justify-between">
              <span className="text-[#5C635E]">Uang Muka (DP {dpPercent}%)</span>
              <span className="tabular-nums-strict font-medium text-[#1F2421]">
                {formatRupiah(result.upfrontCosts.downPaymentAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C635E]">Estimasi BPHTB</span>
              <span className="tabular-nums-strict font-medium text-[#1F2421]">
                {formatRupiah(result.upfrontCosts.estimatedBphtb)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C635E]">Estimasi AJB & Notaris (~1%)</span>
              <span className="tabular-nums-strict font-medium text-[#1F2421]">
                {formatRupiah(result.upfrontCosts.estimatedNotaryAjb)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C635E]">Estimasi Biaya Bank (~1%)</span>
              <span className="tabular-nums-strict font-medium text-[#1F2421]">
                {formatRupiah(result.upfrontCosts.estimatedBankAdmin)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E6E2D8] pt-2 font-semibold">
              <span className="text-[#1F2421]">Total Estimasi Dana Awal</span>
              <span className="tabular-nums-strict text-[#C47A4B]">
                {formatRupiah(result.upfrontCosts.totalEstimatedUpfront)}
              </span>
            </div>
          </div>

          {/* Toggle Cek Kesiapan Cicilan */}
          <div className="border-t border-[#E6E2D8] pt-3">
            <button
              type="button"
              onClick={() => setShowDsrCheck((v) => !v)}
              className="text-sm font-semibold text-[#2F5D50] underline-offset-4 hover:underline"
            >
              {showDsrCheck
                ? "Tutup Cek Kesiapan Cicilan"
                : "Cek Kesiapan Cicilan (privat di browser)"}
            </button>

            {showDsrCheck && (
              <div className="mt-3 space-y-3 rounded-lg bg-white p-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="dsr-income" className="text-xs text-[#5C635E]">
                      Penghasilan Bulanan (Rp)
                    </Label>
                    <Input
                      id="dsr-income"
                      type="number"
                      step={500000}
                      value={monthlyIncome}
                      onChange={(e) =>
                        setMonthlyIncome(Math.max(0, Number(e.target.value)))
                      }
                      className="tabular-nums-strict h-9 border-[#E6E2D8]"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="dsr-debt" className="text-xs text-[#5C635E]">
                      Cicilan Lain / Bulan (Rp)
                    </Label>
                    <Input
                      id="dsr-debt"
                      type="number"
                      step={250000}
                      value={existingInstallments}
                      onChange={(e) =>
                        setExistingInstallments(
                          Math.max(0, Number(e.target.value))
                        )
                      }
                      className="tabular-nums-strict h-9 border-[#E6E2D8]"
                    />
                  </div>
                </div>

                <div
                  className={cn(
                    "flex items-start gap-2.5 rounded-lg p-3 text-xs leading-relaxed",
                    dsr.status === "AMAN"
                      ? "bg-[#2F5D50]/10 text-[#244A40]"
                      : "bg-[#FCEEEB] text-[#B84A39]"
                  )}
                >
                  {dsr.status === "AMAN" ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  )}
                  <div>
                    <p className="tabular-nums-strict font-semibold">
                      {dsr.label} — Rasio Cicilan {dsr.ratioPercent}%
                    </p>
                    <p className="mt-0.5">{dsr.description}</p>
                  </div>
                </div>
                <p className="text-[11px] text-[#5C635E]">
                  Angka di atas hanya dihitung di perangkat Anda dan tidak
                  disimpan ke server.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[#5C635E]">
        {siteConfig.disclaimer}
      </p>
    </section>
  );
}
