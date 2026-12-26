"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { formatDateId, formatRupiahShort } from "@/lib/format";
import {
  PROPERTY_STATUS_LABELS,
  type PropertyStatus,
} from "@/schemas/property.schema";
import { cn } from "cn";

const FILTER_TABS = [
  { id: "ALL", label: "Semua" },
  { id: "AVAILABLE", label: "Tersedia" },
  { id: "DRAFT", label: "Draf" },
  { id: "SURVEY_NEGO", label: "Proses Survei/Nego" },
  { id: "DP_KPR", label: "DP / KPR" },
  { id: "SOLD", label: "Terjual" },
  { id: "ARCHIVED", label: "Diarsipkan" },
] as const;

type FilterTabId = (typeof FILTER_TABS)[number]["id"];

export default function AdminListingsPage() {
  const { properties, updatePropertyStatus } = useAdminStore();
  const [tab, setTab] = useState<FilterTabId>("ALL");

  const filtered = properties.filter((p) => {
    switch (tab) {
      case "AVAILABLE":
        return p.status === "AVAILABLE";
      case "DRAFT":
        return p.status === "DRAFT";
      case "SURVEY_NEGO":
        return p.status === "SURVEY_BOOKED" || p.status === "NEGOTIATION";
      case "DP_KPR":
        return (
          p.status === "DP_BOOKING" ||
          p.status === "KPR_PROCESS" ||
          p.status === "CASH_PROCESS"
        );
      case "SOLD":
        return p.status === "SOLD";
      case "ARCHIVED":
        return p.status === "ARCHIVED";
      default:
        return true;
    }
  });

  function handleStatusChange(id: string, code: string, next: PropertyStatus) {
    updatePropertyStatus(id, next);
    toast.success(`Status ${code} diubah ke "${PROPERTY_STATUS_LABELS[next]}".`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl">
            Kelola Rumah
          </h1>
          <p className="mt-1 text-[15px] text-[#5C635E]">
            Total {properties.length} rumah tercatat di ruang kerja admin.
          </p>
        </div>
        <Link
          href="/admin/listings/new"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2F5D50] px-4 text-sm font-semibold text-white hover:bg-[#244A40]"
        >
          <Plus className="size-4" />
          <span>Tambah Rumah</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex h-10 items-center rounded-lg border px-3.5 text-sm font-medium transition-colors",
              tab === t.id
                ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                : "border-[#E6E2D8] bg-white text-[#1F2421] hover:bg-[#EFECE6]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Desktop Table (max 6 columns) */}
      <div className="hidden overflow-x-auto rounded-2xl border border-[#E6E2D8] bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E6E2D8] bg-[#F7F5F0] text-xs font-semibold text-[#5C635E]">
              <th className="px-4 py-3.5">Foto & Nama</th>
              <th className="px-4 py-3.5">Area</th>
              <th className="px-4 py-3.5">Harga</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Update Terakhir</th>
              <th className="px-4 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2D8]">
            {filtered.map((prop) => (
              <tr key={prop.id} className="hover:bg-[#F7F5F0]/50">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-[#EFECE6]">
                      <Image
                        src={prop.images[0]}
                        alt={prop.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-1 font-semibold text-[#1F2421]">
                        {prop.title}
                      </p>
                      <p className="tabular-nums-strict text-xs text-[#5C635E]">
                        {prop.code} · LT {prop.landArea} / LB{" "}
                        {prop.buildingArea}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-[#1F2421]">{prop.district}</td>
                <td className="tabular-nums-strict px-4 py-3.5 font-semibold text-[#1F2421]">
                  {formatRupiahShort(prop.price)}
                </td>
                <td className="px-4 py-3.5">
                  <select
                    aria-label={`Ubah status ${prop.code}`}
                    value={prop.status}
                    onChange={(e) =>
                      handleStatusChange(
                        prop.id,
                        prop.code,
                        e.target.value as PropertyStatus
                      )
                    }
                    className="h-9 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-2.5 text-xs font-semibold text-[#1F2421]"
                  >
                    {(Object.keys(PROPERTY_STATUS_LABELS) as PropertyStatus[]).map(
                      (statusKey) => (
                        <option key={statusKey} value={statusKey}>
                          {PROPERTY_STATUS_LABELS[statusKey]}
                        </option>
                      )
                    )}
                  </select>
                </td>
                <td className="px-4 py-3.5 text-xs text-[#5C635E]">
                  {formatDateId(prop.lastVerifiedAt)}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Link
                    href={`/admin/listings/${prop.id}/edit`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-semibold text-[#1F2421] hover:border-[#2F5D50] hover:text-[#2F5D50]"
                  >
                    <Pencil className="size-3.5" />
                    <span>Ubah</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((prop) => (
          <div
            key={prop.id}
            className="rounded-2xl border border-[#E6E2D8] bg-white p-4"
          >
            <div className="flex gap-3">
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[#EFECE6]">
                <Image
                  src={prop.images[0]}
                  alt={prop.title}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold text-[#1F2421]">
                  {prop.title}
                </p>
                <p className="tabular-nums-strict mt-1 text-sm font-bold text-[#2F5D50]">
                  {formatRupiahShort(prop.price)}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <select
                value={prop.status}
                onChange={(e) =>
                  handleStatusChange(
                    prop.id,
                    prop.code,
                    e.target.value as PropertyStatus
                  )
                }
                className="h-10 flex-1 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-2.5 text-xs font-semibold"
              >
                {(Object.keys(PROPERTY_STATUS_LABELS) as PropertyStatus[]).map(
                  (statusKey) => (
                    <option key={statusKey} value={statusKey}>
                      {PROPERTY_STATUS_LABELS[statusKey]}
                    </option>
                  )
                )}
              </select>
              <Link
                href={`/admin/listings/${prop.id}/edit`}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-white px-3.5 text-xs font-semibold text-[#1F2421]"
              >
                <Pencil className="size-3.5" />
                <span>Ubah</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
