"use client";

import { useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { toast } from "sonner";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { formatDateId, formatRupiah } from "@/lib/format";
import {
  CASH_STAGES,
  KPR_STAGES,
  TRANSACTION_STAGE_LABELS,
  type PaymentScheme,
  type TransactionStage,
} from "@/schemas/transaction.schema";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "cn";

export default function AdminTransactionsPage() {
  const {
    transactions,
    updateTransactionStage,
    toggleTransactionChecklist,
    updateTransactionDeadline,
    toggleTransactionCommissionPaid,
  } = useAdminStore();

  const [schemeFilter, setSchemeFilter] = useState<"ALL" | PaymentScheme>(
    "ALL"
  );

  const activeList = transactions.filter((t) => t.stage !== "SOLD");
  const historyList = transactions.filter(
    (t) =>
      t.stage === "SOLD" &&
      (schemeFilter === "ALL" || t.scheme === schemeFilter)
  );

  const totalSold = transactions.filter((t) => t.stage === "SOLD").length;
  const totalCommissionReceived = transactions
    .filter((t) => t.commissionPaid)
    .reduce((sum, t) => sum + t.commissionAmount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl">
          Transaksi & KPR
        </h1>
        <p className="mt-1 text-[15px] text-[#5C635E]">
          Pantau progres pembayaran, dokumen KPR, dan kesepakatan komisi.
        </p>
      </div>

      {/* Catatan Privat */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#E6E2D8] bg-white p-4 text-xs leading-relaxed text-[#5C635E]">
        <Info className="mt-0.5 size-4 shrink-0 text-[#2F5D50]" />
        <span>
          Halaman ini adalah <strong>buku catatan progres privat</strong>.
          Website tidak memproses transfer uang langsung. Pada KPR, bank
          mencairkan dana langsung ke pemilik lalu pemilik membayarkan fee
          komisi sesuai kesepakatan.
        </span>
      </div>

      <Tabs defaultValue="active" className="space-y-5">
        <TabsList className="bg-[#EFECE6]">
          <TabsTrigger value="active" className="px-4 text-sm">
            Transaksi Berjalan ({activeList.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="px-4 text-sm">
            Riwayat Selesai ({totalSold})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-5">
          {activeList.map((trx) => {
            const stages = trx.scheme === "KPR" ? KPR_STAGES : CASH_STAGES;
            const currentIdx = stages.indexOf(trx.stage as never);
            const netToOwner =
              trx.dealPrice - trx.estimatedTaxNotary - trx.commissionAmount;

            return (
              <div
                key={trx.id}
                className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#2F5D50] px-2 py-0.5 text-xs font-semibold text-white">
                        {trx.scheme}
                      </span>
                      <span className="text-xs font-medium text-[#5C635E]">
                        {trx.propertyCode} · {trx.propertyDistrict}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-semibold text-[#1F2421]">
                      {trx.propertyTitle}
                    </h2>
                    <p className="text-sm text-[#5C635E]">
                      Pembeli: <strong className="text-[#1F2421]">{trx.buyerName}</strong>{" "}
                      · Pemilik: <strong className="text-[#1F2421]">{trx.ownerName}</strong>
                      {trx.bankName ? ` · ${trx.bankName}` : ""}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-[#5C635E]">Tahap Saat Ini</Label>
                    <select
                      value={trx.stage}
                      onChange={(e) => {
                        const next = e.target.value as TransactionStage;
                        updateTransactionStage(trx.id, next);
                        toast.success(
                          `Tahap ${trx.propertyCode} diperbarui ke "${TRANSACTION_STAGE_LABELS[next]}".`
                        );
                      }}
                      className="h-10 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-xs font-semibold text-[#1F2421]"
                    >
                      {stages.map((st) => (
                        <option key={st} value={st}>
                          {TRANSACTION_STAGE_LABELS[st]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Progress Stepper */}
                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {stages.map((st, idx) => {
                    const done = idx <= currentIdx;
                    return (
                      <div
                        key={st}
                        className={cn(
                          "rounded-lg border px-2.5 py-2 text-center text-[11px] font-semibold leading-tight",
                          done
                            ? "border-[#2F5D50] bg-[#2F5D50]/10 text-[#2F5D50]"
                            : "border-[#E6E2D8] bg-[#F7F5F0] text-[#5C635E]"
                        )}
                      >
                        <span className="tabular-nums-strict mr-1">
                          {idx + 1}.
                        </span>
                        {TRANSACTION_STAGE_LABELS[st]}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 grid gap-5 lg:grid-cols-12">
                  {/* Checklist Dokumen */}
                  <div className="space-y-3 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#1F2421]">
                        Checklist Dokumen {trx.scheme}
                      </h3>
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-[#5C635E]">
                          Batas Waktu {trx.scheme === "KPR" ? "SP3K" : "Akad"}:
                        </Label>
                        <Input
                          type="date"
                          value={trx.deadlineDate ?? ""}
                          onChange={(e) =>
                            updateTransactionDeadline(trx.id, e.target.value)
                          }
                          className="h-9 w-auto border-[#E6E2D8] bg-[#F7F5F0] text-xs"
                        />
                      </div>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {trx.checklist.map((item) => (
                        <label
                          key={item.id}
                          className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 py-2 text-sm text-[#1F2421]"
                        >
                          <Checkbox
                            checked={item.checked}
                            onCheckedChange={() =>
                              toggleTransactionChecklist(trx.id, item.id)
                            }
                          />
                          <span
                            className={
                              item.checked ? "line-through opacity-70" : ""
                            }
                          >
                            {item.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Ringkasan Net Deal Privat */}
                  <div className="rounded-xl border border-[#D99B26]/35 bg-[#FBF3E0]/50 p-4 text-sm lg:col-span-5">
                    <h3 className="text-xs font-semibold text-[#9A6B12]">
                      Ringkasan Hitungan Bersih (Privat)
                    </h3>
                    <div className="mt-3 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-[#5C635E]">Harga Deal</span>
                        <span className="tabular-nums-strict font-semibold text-[#1F2421]">
                          {formatRupiah(trx.dealPrice)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#5C635E]">DP / Booking</span>
                        <span className="tabular-nums-strict text-[#1F2421]">
                          {formatRupiah(trx.dpAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#5C635E]">
                          Estimasi Pajak / Notaris
                        </span>
                        <span className="tabular-nums-strict text-[#1F2421]">
                          − {formatRupiah(trx.estimatedTaxNotary)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#5C635E]">Fee Komisi</span>
                        <span className="tabular-nums-strict font-semibold text-[#2F5D50]">
                          − {formatRupiah(trx.commissionAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-[#D99B26]/30 pt-2 font-semibold">
                        <span className="text-[#1F2421]">
                          Est. Bersih Diterima Owner
                        </span>
                        <span className="tabular-nums-strict text-[#1F2421]">
                          {formatRupiah(netToOwner)}
                        </span>
                      </div>
                    </div>

                    <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#1F2421]">
                      <Checkbox
                        checked={trx.commissionPaid}
                        onCheckedChange={() => {
                          toggleTransactionCommissionPaid(trx.id);
                          toast.success("Status penerimaan komisi diperbarui.");
                        }}
                      />
                      <span>Fee komisi sudah diterima</span>
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="history" className="space-y-5">
          {/* Ringkasan Privat */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-5">
              <p className="text-sm text-[#5C635E]">Total Unit Terjual</p>
              <p className="tabular-nums-strict mt-1 font-serif text-3xl font-semibold text-[#1F2421]">
                {totalSold} unit
              </p>
            </div>
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-5">
              <p className="text-sm text-[#5C635E]">
                Total Komisi Diterima (Privat)
              </p>
              <p className="tabular-nums-strict mt-1 font-serif text-3xl font-semibold text-[#2F5D50]">
                {formatRupiah(totalCommissionReceived)}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {(["ALL", "KPR", "CASH"] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setSchemeFilter(sc)}
                className={cn(
                  "h-9 rounded-lg border px-3.5 text-xs font-semibold",
                  schemeFilter === sc
                    ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                    : "border-[#E6E2D8] bg-white text-[#1F2421]"
                )}
              >
                {sc === "ALL" ? "Semua Skema" : sc}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {historyList.map((trx) => (
              <div
                key={trx.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E2D8] bg-white p-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#2F5D50]">
                    <CheckCircle2 className="size-4" />
                    <span>
                      Selesai · {trx.scheme} · {trx.propertyCode}
                    </span>
                  </div>
                  <p className="mt-1 text-base font-semibold text-[#1F2421]">
                    {trx.propertyTitle}
                  </p>
                  <p className="text-xs text-[#5C635E]">
                    Pembeli: {trx.buyerName} · Selesai{" "}
                    {trx.completedAt ? formatDateId(trx.completedAt) : "—"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums-strict text-base font-bold text-[#1F2421]">
                    {formatRupiah(trx.dealPrice)}
                  </p>
                  <p className="tabular-nums-strict text-xs font-semibold text-[#2F5D50]">
                    Komisi: {formatRupiah(trx.commissionAmount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
