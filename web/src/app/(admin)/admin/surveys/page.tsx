"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, MapPin, MessageCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { siteConfig } from "@/config/site";
import {
  buildWhatsAppUrl,
  formatDateTimeId,
  formatRupiahShort,
} from "@/lib/format";
import { findSimilarProperties } from "@/lib/matching";
import { toPublicProperty } from "@/schemas/property.schema";
import {
  REJECTION_REASON_LABELS,
  SURVEY_STATUS_LABELS,
  type RejectionReason,
  type Survey,
} from "@/schemas/survey.schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

const ALL_REASONS: RejectionReason[] = [
  "HARGA_KEMAHALAN",
  "KAMAR_KURANG",
  "AKSES_SEMPIT",
  "LOKASI_JAUH",
  "KONDISI_SURAT",
];

export default function AdminSurveysPage() {
  const router = useRouter();
  const { surveys, properties, markSurveyMatched, markSurveyNotMatched } =
    useAdminStore();

  const [decisionSurvey, setDecisionSurvey] = useState<Survey | null>(null);
  const [selectedReasons, setSelectedReasons] = useState<RejectionReason[]>([]);
  const [decisionNote, setDecisionNote] = useState("");

  const upcoming = surveys.filter((s) => s.status === "SCHEDULED");
  const needFollowUp = surveys.filter(
    (s) => s.status === "COMPLETED_NEED_FOLLOWUP"
  );
  const history = surveys.filter(
    (s) =>
      s.status === "MATCHED" ||
      s.status === "NOT_MATCHED" ||
      s.status === "CANCELLED"
  );

  const publicProperties = useMemo(
    () =>
      properties
        .map((p) => toPublicProperty(p))
        .filter((p): p is NonNullable<typeof p> => p !== null),
    [properties]
  );

  const recommendedAlternatives = useMemo(() => {
    if (!decisionSurvey) return [];
    const target = publicProperties.find(
      (p) => p.id === decisionSurvey.propertyId
    );
    if (!target) return [];
    return findSimilarProperties(target, publicProperties, {
      rejectionReasons: selectedReasons,
      limit: 3,
    });
  }, [decisionSurvey, publicProperties, selectedReasons]);

  function toggleReason(reason: RejectionReason) {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    );
  }

  function handleConfirmNotMatched() {
    if (!decisionSurvey) return;
    markSurveyNotMatched(
      decisionSurvey.id,
      selectedReasons,
      recommendedAlternatives.map((r) => r.item.id),
      decisionNote.trim() || undefined
    );
    toast.success(
      `Tindak lanjut disimpan. Data ${decisionSurvey.buyerName} ditambahkan/diperbarui di Permintaan Pembeli.`
    );
    setDecisionSurvey(null);
    setSelectedReasons([]);
    setDecisionNote("");
  }

  function renderSurveyCard(srv: Survey, showDecisionButtons = false) {
    const sharelocMsg = [
      `Halo ${srv.buyerName}, berikut titik lokasi survei ${srv.propertyCode}:`,
      srv.propertyTitle,
      `Jadwal: ${formatDateTimeId(srv.scheduledAt)}`,
      `Shareloc: ${srv.exactMapsUrl}`,
    ].join("\n");

    return (
      <div
        key={srv.id}
        className="rounded-2xl border border-[#E6E2D8] bg-white p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-base font-semibold text-[#1F2421]">
              {srv.buyerName}
            </p>
            <p className="mt-0.5 text-sm text-[#5C635E]">
              {srv.propertyCode} — {srv.propertyTitle}
            </p>
            <p className="tabular-nums-strict mt-1 text-xs font-medium text-[#2F5D50]">
              {formatDateTimeId(srv.scheduledAt)} ·{" "}
              {formatRupiahShort(srv.propertyPrice)}
            </p>
          </div>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold",
              srv.status === "SCHEDULED"
                ? "bg-[#2F5D50]/10 text-[#2F5D50]"
                : srv.status === "COMPLETED_NEED_FOLLOWUP"
                  ? "bg-[#FBF3E0] text-[#9A6B12]"
                  : srv.status === "MATCHED"
                    ? "bg-[#2F5D50] text-white"
                    : "bg-[#ECEEEB] text-[#6B726D]"
            )}
          >
            {SURVEY_STATUS_LABELS[srv.status]}
          </span>
        </div>

        {srv.notes && (
          <p className="mt-3 rounded-lg bg-[#F7F5F0] px-3.5 py-2 text-sm text-[#5C635E]">
            {srv.notes}
          </p>
        )}

        {srv.rejectionReasons.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {srv.rejectionReasons.map((r) => (
              <span
                key={r}
                className="rounded-full bg-[#FCEEEB] px-2.5 py-0.5 text-xs font-medium text-[#B84A39]"
              >
                {REJECTION_REASON_LABELS[r]}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={srv.exactMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3.5 text-xs font-semibold text-[#1F2421] hover:bg-[#EFECE6]"
          >
            <MapPin className="size-3.5 text-[#C47A4B]" />
            <span>Buka Shareloc</span>
          </a>
          <a
            href={buildWhatsAppUrl(sharelocMsg, srv.buyerPhone)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#2F5D50] px-3.5 text-xs font-semibold text-white hover:bg-[#244A40]"
          >
            <MessageCircle className="size-3.5" />
            <span>Kirim Shareloc ke WA Pembeli</span>
          </a>
        </div>

        {showDecisionButtons && (
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E6E2D8] pt-4 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                markSurveyMatched(srv.id);
                toast.success(
                  `Status ${srv.propertyCode} diubah ke Sedang Nego. Membuka halaman transaksi.`
                );
                router.push("/admin/transactions");
              }}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#2F5D50] px-4 text-sm font-semibold text-white hover:bg-[#244A40]"
            >
              <CheckCircle2 className="size-4" />
              <span>Cocok → Lanjut Negosiasi / Transaksi</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDecisionSurvey(srv);
                setSelectedReasons([]);
                setDecisionNote("");
              }}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#FCEEEB] px-4 text-sm font-semibold text-[#B84A39] hover:bg-[#F7DCD6]"
            >
              <XCircle className="size-4" />
              <span>Kurang Cocok</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl">
          Jadwal Survei & Tindak Lanjut
        </h1>
        <p className="mt-1 text-[15px] text-[#5C635E]">
          Kirim lokasi tepat saat mendekati jadwal dan catat hasil setelah
          survei selesai.
        </p>
      </div>

      <Tabs defaultValue="followup" className="space-y-5">
        <TabsList className="flex-wrap bg-[#EFECE6]">
          <TabsTrigger value="upcoming" className="px-4 text-sm">
            Akan Datang ({upcoming.length})
          </TabsTrigger>
          <TabsTrigger value="followup" className="px-4 text-sm">
            Perlu Catatan ({needFollowUp.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="px-4 text-sm">
            Riwayat ({history.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          {upcoming.map((s) => renderSurveyCard(s, true))}
        </TabsContent>

        <TabsContent value="followup" className="space-y-4">
          {needFollowUp.map((s) => renderSurveyCard(s, true))}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {history.map((s) => renderSurveyCard(s, false))}
        </TabsContent>
      </Tabs>

      {/* Modal Keputusan Kurang Cocok */}
      <Dialog
        open={Boolean(decisionSurvey)}
        onOpenChange={(open) => !open && setDecisionSurvey(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto border-[#E6E2D8] bg-white">
          {decisionSurvey && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl font-semibold text-[#1F2421]">
                  Alasan Kurang Cocok — {decisionSurvey.buyerName}
                </DialogTitle>
              </DialogHeader>
              <p className="text-sm text-[#5C635E]">
                Pilih alasan utama agar kami otomatis menyiapkan 3 saran rumah
                lain yang lebih cocok.
              </p>

              <div className="flex flex-wrap gap-2">
                {ALL_REASONS.map((reason) => {
                  const active = selectedReasons.includes(reason);
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => toggleReason(reason)}
                      className={cn(
                        "inline-flex h-10 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors",
                        active
                          ? "border-[#B84A39] bg-[#B84A39] text-white"
                          : "border-[#E6E2D8] bg-[#F7F5F0] text-[#1F2421]"
                      )}
                    >
                      {REJECTION_REASON_LABELS[reason]}
                    </button>
                  );
                })}
              </div>

              <Textarea
                rows={2}
                value={decisionNote}
                onChange={(e) => setDecisionNote(e.target.value)}
                placeholder="Catatan singkat tambahan (opsional)..."
                className="border-[#E6E2D8] bg-[#F7F5F0]"
              />

              {recommendedAlternatives.length > 0 && (
                <div className="rounded-xl border border-[#E6E2D8] bg-[#F7F5F0] p-4">
                  <p className="text-xs font-semibold text-[#2F5D50]">
                    3 Saran Rumah Lain yang Mirip:
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {recommendedAlternatives.map(({ item, reasons }) => (
                      <li
                        key={item.id}
                        className="rounded-lg bg-white p-3 text-sm"
                      >
                        <p className="font-semibold text-[#1F2421]">
                          {item.code} — {item.title}
                        </p>
                        <p className="tabular-nums-strict text-xs text-[#5C635E]">
                          {formatRupiahShort(item.price)} · {item.district}
                          {reasons.length > 0 ? ` · ${reasons.join(", ")}` : ""}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={buildWhatsAppUrl(
                      [
                        `Halo ${decisionSurvey.buyerName}, terima kasih sudah survei hari ini.`,
                        `Berikut alternatif lain dari ${siteConfig.brandName} yang mungkin lebih pas:`,
                        ...recommendedAlternatives.map(
                          ({ item }, idx) =>
                            `${idx + 1}. ${item.title} (${formatRupiahShort(item.price)}) - ${siteConfig.siteUrl}/rumah/${item.slug}`
                        ),
                      ].join("\n"),
                      decisionSurvey.buyerPhone
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#2F5D50] bg-white text-xs font-semibold text-[#2F5D50] hover:bg-[#2F5D50] hover:text-white"
                  >
                    <MessageCircle className="size-3.5" />
                    <span>Kirim Opsi Baru ke WA</span>
                  </a>
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmNotMatched}
                className="flex h-11 w-full items-center justify-center rounded-lg bg-[#2F5D50] text-sm font-semibold text-white hover:bg-[#244A40]"
              >
                Simpan Catatan & Perbarui Permintaan Pembeli
              </button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
