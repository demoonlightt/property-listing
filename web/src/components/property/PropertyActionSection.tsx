"use client";

import { useMemo, useState } from "react";
import { MessageCircle, RefreshCcw } from "lucide-react";
import { ListingCard } from "@/components/property/ListingCard";
import {
  buildPropertyInquiryWaUrl,
  formatRupiah,
  formatRupiahShort,
} from "@/lib/format";
import { findSimilarProperties } from "@/lib/matching";
import { type PublicProperty } from "@/schemas/property.schema";
import {
  REJECTION_REASON_LABELS,
  type RejectionReason,
} from "@/schemas/survey.schema";
import { cn } from "cn";

const QUICK_REASONS: RejectionReason[] = [
  "HARGA_KEMAHALAN",
  "KAMAR_KURANG",
  "AKSES_SEMPIT",
  "LOKASI_JAUH",
];

export function PropertyStickyActionCard({
  property,
}: {
  property: PublicProperty;
}) {
  const isSold = property.publicStatus === "SOLD";
  const waUrl = buildPropertyInquiryWaUrl({
    code: property.code,
    title: property.title,
    price: property.price,
    slug: property.slug,
  });

  return (
    <>
      {/* Desktop Sticky Card */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 space-y-4">
          <div className="rounded-2xl border border-[#E6E2D8] bg-white p-6">
            <p className="text-xs font-semibold text-[#5C635E]">
              Kode Unit:{" "}
              <span className="tabular-nums-strict text-[#1F2421]">
                {property.code}
              </span>
            </p>
            <p className="tabular-nums-strict mt-2 text-3xl font-bold tracking-tight text-[#1F2421]">
              {isSold ? "Sudah Terjual" : formatRupiah(property.price)}
            </p>
            {!isSold && (
              <p className="mt-1 text-sm text-[#5C635E]">
                Harga{" "}
                <strong className="font-semibold text-[#1F2421]">
                  {property.priceType === "NEGO" ? "bisa nego" : "nett"}
                </strong>{" "}
                · {property.certificate} / {property.buildingPermit}
              </p>
            )}

            <div className="mt-5 space-y-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#2F5D50] px-4 text-[15px] font-semibold text-white transition-colors hover:bg-[#244A40]"
              >
                <MessageCircle className="size-4.5" />
                <span>
                  {isSold
                    ? "Tanya Rumah Serupa (WA)"
                    : "Atur Jadwal Survei (WhatsApp)"}
                </span>
              </a>

              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById("rekomendasi-mirip")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-4 text-sm font-medium text-[#1F2421] transition-colors hover:border-[#2F5D50] hover:text-[#2F5D50]"
              >
                <RefreshCcw className="size-4" />
                <span>Kurang Cocok? Lihat Rumah Mirip</span>
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-[#F7F5F0] p-3.5 text-xs leading-relaxed text-[#5C635E]">
              <p className="font-semibold text-[#1F2421]">
                Alur setelah klik WhatsApp:
              </p>
              <p className="mt-1">
                Konfirmasi jadwal → Terima Shareloc → Survei lokasi → Nego /
                Cash / KPR
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6E2D8] bg-white/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="tabular-nums-strict truncate text-lg font-bold text-[#1F2421]">
              {isSold ? "Terjual" : formatRupiahShort(property.price)}
            </p>
            <p className="truncate text-xs text-[#5C635E]">
              {property.code} · {property.priceType === "NEGO" ? "Nego" : "Nett"}
            </p>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[#2F5D50] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#244A40]"
          >
            <MessageCircle className="size-4" />
            <span>Tanya / Survei WA</span>
          </a>
        </div>
      </div>
    </>
  );
}

export function SimilarPropertiesSection({
  property,
  allCandidates,
}: {
  property: PublicProperty;
  allCandidates: PublicProperty[];
}) {
  const [selectedReasons, setSelectedReasons] = useState<RejectionReason[]>([]);

  function toggleReason(reason: RejectionReason) {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    );
  }

  const similarUnits = useMemo(
    () =>
      findSimilarProperties(property, allCandidates, {
        rejectionReasons: selectedReasons,
        limit: 3,
      }),
    [property, allCandidates, selectedReasons]
  );

  if (similarUnits.length === 0) return null;

  return (
    <section
      id="rekomendasi-mirip"
      className="mt-12 scroll-mt-24 border-t border-[#E6E2D8] pt-10"
    >
      <div>
        <h2 className="font-serif text-2xl font-semibold text-[#1F2421]">
          Rumah Lain yang Mirip
        </h2>
        <p className="mt-1.5 text-[15px] text-[#5C635E]">
          Kurang cocok dengan unit ini? Pilih alasan singkat agar rekomendasi
          langsung disesuaikan.
        </p>
      </div>

      {/* Chip alasan cepat */}
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_REASONS.map((reason) => {
          const active = selectedReasons.includes(reason);
          return (
            <button
              key={reason}
              type="button"
              onClick={() => toggleReason(reason)}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors",
                active
                  ? "border-[#C47A4B] bg-[#C47A4B] text-white"
                  : "border-[#E6E2D8] bg-white text-[#1F2421] hover:border-[#C47A4B]/60"
              )}
            >
              {REJECTION_REASON_LABELS[reason]}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {similarUnits.map(({ item, reasons }) => (
          <div key={item.id} className="flex flex-col gap-2">
            <ListingCard property={item} />
            {reasons.length > 0 && (
              <p className="px-1 text-xs text-[#2F5D50]">
                {reasons.join(" · ")}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
