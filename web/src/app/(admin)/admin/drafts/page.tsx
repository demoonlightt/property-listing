"use client";

import { useState } from "react";
import Image from "next/image";
import { AlertTriangle, Check, Copy, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { siteConfig } from "@/config/site";
import {
  formatDateTimeId,
  formatRupiahShort,
  generateSlug,
} from "@/lib/format";
import {
  DRAFT_STATUS_LABELS,
  type TelegramDraft,
} from "@/schemas/draft.schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

export default function AdminDraftsPage() {
  const { drafts, updateDraft, addProperty } = useAdminStore();
  const [selectedId, setSelectedId] = useState<string>(drafts[0]?.id ?? "");
  const [broadcastText, setBroadcastText] = useState("");
  const [broadcastModalOpen, setBroadcastModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const selected = drafts.find((d) => d.id === selectedId) ?? drafts[0];

  function updateParsedField(
    draft: TelegramDraft,
    key: keyof TelegramDraft["parsed"],
    value: string | number | undefined
  ) {
    const nextParsed = { ...draft.parsed, [key]: value };
    const missing: string[] = [];
    if (!nextParsed.price) missing.push("Harga tayang");
    if (!nextParsed.landArea) missing.push("Luas tanah (LT)");
    if (!nextParsed.buildingArea) missing.push("Luas bangunan (LB)");
    if (!nextParsed.district) missing.push("Area / Kecamatan");
    if (!nextParsed.certificate) missing.push("Sertifikat");
    if (!nextParsed.ownerPhone) missing.push("Nomor pemilik (owner)");
    if (!nextParsed.exactMapsUrl) missing.push("Link shareloc Google Maps");

    updateDraft(draft.id, { parsed: nextParsed, missingFields: missing });
  }

  function handlePublish(draft: TelegramDraft) {
    if (!draft.parsed.price || !draft.parsed.title || !draft.parsed.district) {
      toast.error(
        "Lengkapi minimal Judul, Harga tayang, dan Area sebelum menayangkan."
      );
      return;
    }

    const codeNum = Math.floor(200 + Math.random() * 799);
    const code = `RT-${codeNum}`;
    const slug = `${generateSlug(draft.parsed.title)}-${codeNum}`;
    const now = new Date().toISOString();

    addProperty({
      id: `prop-tg-${Date.now()}`,
      code,
      slug,
      title: draft.parsed.title,
      description: draft.rawMessage,
      price: draft.parsed.price,
      priceType: draft.parsed.priceType ?? "NEGO",
      district: draft.parsed.district,
      city: "Tangerang Selatan",
      areaLabel: `Sekitar ${draft.parsed.district} (radius ±500m)`,
      areaCenterLat: -6.2832,
      areaCenterLng: 106.7115,
      areaRadiusMeters: 500,
      landArea: draft.parsed.landArea ?? 90,
      buildingArea: draft.parsed.buildingArea ?? 80,
      bedrooms: draft.parsed.bedrooms ?? 3,
      bathrooms: draft.parsed.bathrooms ?? 2,
      floors: 1,
      carport: 1,
      furnish: "UNFURNISHED",
      projectType: draft.parsed.projectType ?? "SECOND",
      electricity: draft.parsed.electricity ?? 2200,
      waterSource: "PDAM",
      roadAccess: draft.parsed.roadAccess ?? "2_MOBIL",
      floodFree: true,
      facing: "Selatan",
      certificate: draft.parsed.certificate ?? "SHM",
      buildingPermit: draft.parsed.buildingPermit ?? "IMB",
      isCornerLot: false,
      images: draft.photos,
      features: [],
      priceHistory: [
        { date: now, price: draft.parsed.price, note: "Tayang dari draf Telegram" },
      ],
      status: "AVAILABLE",
      ownerName: draft.parsed.ownerName ?? "Pemilik (belum dilengkapi)",
      ownerPhone: draft.parsed.ownerPhone ?? "081200000000",
      exactMapsUrl:
        draft.parsed.exactMapsUrl ?? "https://maps.google.com/?q=-6.2832,106.7115",
      commissionAgreement: "2,5% dari harga deal",
      watermarkEnabled: true,
      lastVerifiedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    updateDraft(draft.id, { status: "PUBLISHED" });

    const caption = [
      `🏠 LISTING BARU — ${code}`,
      draft.parsed.title,
      `📍 Area: ${draft.parsed.district}`,
      `💰 Harga: ${formatRupiahShort(draft.parsed.price)} (${
        draft.parsed.priceType === "NETT" ? "Nett" : "Nego"
      })`,
      `📐 LT ${draft.parsed.landArea ?? "-"} m² / LB ${
        draft.parsed.buildingArea ?? "-"
      } m²`,
      `🛏️ ${draft.parsed.bedrooms ?? "-"} KT · ${
        draft.parsed.bathrooms ?? "-"
      } KM · ${draft.parsed.certificate ?? "SHM"}`,
      "",
      `Detail lengkap & simulasi KPR:`,
      `${siteConfig.siteUrl}/rumah/${slug}`,
    ].join("\n");

    setBroadcastText(caption);
    setCopied(false);
    setBroadcastModalOpen(true);
    toast.success(`${code} berhasil diterbitkan ke website.`);
  }

  async function copyBroadcast() {
    try {
      await navigator.clipboard.writeText(broadcastText);
      setCopied(true);
      toast.success("Teks grup Telegram berhasil disalin.");
    } catch {
      toast.error("Gagal menyalin otomatis. Silakan salin manual.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl">
          Draf dari Bot Telegram
        </h1>
        <p className="mt-1 text-[15px] text-[#5C635E]">
          Periksa ulang hasil pembacaan pesan mentah sebelum ditayangkan ke
          website.
        </p>
      </div>

      {/* Selector chips */}
      <div className="flex flex-wrap gap-2">
        {drafts.map((draft, idx) => (
          <button
            key={draft.id}
            type="button"
            onClick={() => setSelectedId(draft.id)}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors",
              selected?.id === draft.id
                ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                : "border-[#E6E2D8] bg-white text-[#1F2421] hover:bg-[#EFECE6]"
            )}
          >
            <span>Draf #{idx + 1}</span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[11px] font-semibold",
                selected?.id === draft.id
                  ? "bg-white/20 text-white"
                  : draft.status === "PENDING_REVIEW"
                    ? "bg-[#FBF3E0] text-[#9A6B12]"
                    : draft.status === "PUBLISHED"
                      ? "bg-[#2F5D50]/10 text-[#2F5D50]"
                      : "bg-[#ECEEEB] text-[#6B726D]"
              )}
            >
              {DRAFT_STATUS_LABELS[draft.status]}
            </span>
          </button>
        ))}
      </div>

      {/* Split View 2 Kolom */}
      {selected && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Kiri: Pesan Mentah Telegram */}
          <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#1F2421]">
                Pesan Asli Telegram
              </h2>
              <span className="text-xs text-[#5C635E]">
                {formatDateTimeId(selected.receivedAt)}
              </span>
            </div>

            <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-[#E6E2D8] bg-[#F7F5F0] p-4 font-sans text-[15px] leading-relaxed text-[#1F2421]">
              {selected.rawMessage}
            </pre>

            {selected.photos.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-[#5C635E]">
                  Lampiran Foto ({selected.photos.length})
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {selected.photos.map((photo, idx) => (
                    <div
                      key={`${photo}-${idx}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#EFECE6]"
                    >
                      <Image
                        src={photo}
                        alt={`Foto draf ${idx + 1}`}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Kanan: Hasil Pemisahan Otomatis (Editable) */}
          <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-[#1F2421]">
              Hasil Pemisahan Otomatis (Bisa Diedit)
            </h2>

            {selected.missingFields.length > 0 && (
              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#D99B26]/35 bg-[#FBF3E0] p-3.5 text-xs text-[#6B4B0E]">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#D99B26]" />
                <div>
                  <p className="font-semibold">Data belum lengkap:</p>
                  <p className="mt-0.5">{selected.missingFields.join(", ")}</p>
                </div>
              </div>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-sm font-medium">Judul Rumah</Label>
                <Input
                  value={selected.parsed.title ?? ""}
                  onChange={(e) =>
                    updateParsedField(selected, "title", e.target.value)
                  }
                  className="h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Harga Tayang (Rp)</Label>
                <Input
                  type="number"
                  value={selected.parsed.price ?? ""}
                  onChange={(e) =>
                    updateParsedField(
                      selected,
                      "price",
                      e.target.value ? Number(e.target.value) : undefined
                    )
                  }
                  className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Area / Kecamatan</Label>
                <Input
                  value={selected.parsed.district ?? ""}
                  onChange={(e) =>
                    updateParsedField(selected, "district", e.target.value)
                  }
                  className="h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Luas Tanah (m²)</Label>
                <Input
                  type="number"
                  value={selected.parsed.landArea ?? ""}
                  onChange={(e) =>
                    updateParsedField(
                      selected,
                      "landArea",
                      e.target.value ? Number(e.target.value) : undefined
                    )
                  }
                  className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Luas Bangunan (m²)</Label>
                <Input
                  type="number"
                  value={selected.parsed.buildingArea ?? ""}
                  onChange={(e) =>
                    updateParsedField(
                      selected,
                      "buildingArea",
                      e.target.value ? Number(e.target.value) : undefined
                    )
                  }
                  className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Nomor Pemilik (Privat)
                </Label>
                <Input
                  value={selected.parsed.ownerPhone ?? ""}
                  onChange={(e) =>
                    updateParsedField(selected, "ownerPhone", e.target.value)
                  }
                  placeholder="Belum terdeteksi"
                  className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Link Shareloc Asli (Privat)
                </Label>
                <Input
                  value={selected.parsed.exactMapsUrl ?? ""}
                  onChange={(e) =>
                    updateParsedField(selected, "exactMapsUrl", e.target.value)
                  }
                  placeholder="Belum terdeteksi"
                  className="h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#E6E2D8] pt-5">
              <button
                type="button"
                onClick={() => handlePublish(selected)}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2F5D50] px-4 text-sm font-semibold text-white hover:bg-[#244A40]"
              >
                <Send className="size-4" />
                <span>Terbitkan ke Website (+ Siapkan Teks Grup)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  updateDraft(selected.id, { status: "SAVED_DRAFT" });
                  toast.success("Disimpan sebagai draf.");
                }}
                className="inline-flex h-11 items-center rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-4 text-sm font-semibold text-[#1F2421] hover:bg-[#EFECE6]"
              >
                Simpan sebagai Draf
              </button>
              <button
                type="button"
                onClick={() => {
                  updateDraft(selected.id, { status: "REJECTED" });
                  toast.info("Draf ditandai ditolak / diarsipkan.");
                }}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#FCEEEB] px-4 text-sm font-semibold text-[#B84A39] hover:bg-[#F7DCD6]"
              >
                <Trash2 className="size-4" />
                <span>Hapus / Tolak</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Modal Pratinjau Teks Siap Salin Grup Telegram */}
      <Dialog open={broadcastModalOpen} onOpenChange={setBroadcastModalOpen}>
        <DialogContent className="max-w-lg border-[#E6E2D8] bg-white">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl font-semibold text-[#1F2421]">
              Teks Siap Bagikan ke Grup Telegram
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[#5C635E]">
            Salin ringkasan di bawah untuk dibagikan ke Grup Telegram{" "}
            <strong>Listing Only</strong> (tanpa data kontak pemilik).
          </p>
          <pre className="whitespace-pre-wrap rounded-xl border border-[#E6E2D8] bg-[#F7F5F0] p-4 font-sans text-sm leading-relaxed text-[#1F2421]">
            {broadcastText}
          </pre>
          <button
            type="button"
            onClick={copyBroadcast}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2F5D50] text-sm font-semibold text-white hover:bg-[#244A40]"
          >
            {copied ? (
              <>
                <Check className="size-4" />
                <span>Sudah Disalin!</span>
              </>
            ) : (
              <>
                <Copy className="size-4" />
                <span>Salin Teks Grup</span>
              </>
            )}
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
