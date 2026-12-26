"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  MessageCircle,
  MessageSquarePlus,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import {
  buildWhatsAppUrl,
  daysSince,
  formatDateTimeId,
  formatRupiahShort,
} from "@/lib/format";

export default function AdminDashboardPage() {
  const {
    adminName,
    properties,
    drafts,
    surveys,
    transactions,
    verifyPropertyStillAvailable,
    updatePropertyStatus,
  } = useAdminStore();

  const availableCount = properties.filter(
    (p) => p.status === "AVAILABLE"
  ).length;
  const pendingDraftCount = drafts.filter(
    (d) => d.status === "PENDING_REVIEW"
  ).length;
  const upcomingSurveys = surveys.filter((s) => s.status === "SCHEDULED");
  const activeTransactionsCount = transactions.filter(
    (t) => t.stage !== "SOLD"
  ).length;

  // Pengingat cek ulang (>30 hari) untuk unit AVAILABLE
  const staleProperties = properties.filter(
    (p) => p.status === "AVAILABLE" && daysSince(p.lastVerifiedAt) > 30
  );

  return (
    <div className="space-y-8">
      {/* Sapaan & 3 Tombol Aksi Cepat */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl">
            Halo, {adminName.split(" ")[0]}
          </h1>
          <p className="mt-1 text-[15px] text-[#5C635E]">
            Ringkasan kondisi rumah, draf masuk, dan jadwal survei hari ini.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/listings/new"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2F5D50] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#244A40]"
          >
            <Plus className="size-4" />
            <span>Tambah Rumah</span>
          </Link>
          <Link
            href="/admin/drafts"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E6E2D8] bg-white px-4 text-sm font-semibold text-[#1F2421] transition-colors hover:bg-[#EFECE6]"
          >
            <MessageSquarePlus className="size-4 text-[#C47A4B]" />
            <span>Cek Draf Telegram</span>
          </Link>
          <Link
            href="/admin/surveys"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E6E2D8] bg-white px-4 text-sm font-semibold text-[#1F2421] transition-colors hover:bg-[#EFECE6]"
          >
            <CalendarClock className="size-4 text-[#2F5D50]" />
            <span>Catat Jadwal Survei</span>
          </Link>
        </div>
      </div>

      {/* 4 Kartu Statistik Inti */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Rumah Tersedia",
            value: availableCount,
            href: "/admin/listings",
            accent: "text-[#2F5D50]",
          },
          {
            label: "Draf Menunggu Cek",
            value: pendingDraftCount,
            href: "/admin/drafts",
            accent: "text-[#C47A4B]",
          },
          {
            label: "Jadwal Survei Minggu Ini",
            value: upcomingSurveys.length,
            href: "/admin/surveys",
            accent: "text-[#1F2421]",
          },
          {
            label: "Proses Transaksi / KPR",
            value: activeTransactionsCount,
            href: "/admin/transactions",
            accent: "text-[#1F2421]",
          },
        ].map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl border border-[#E6E2D8] bg-white p-5 transition-colors hover:border-[#2F5D50]/50"
          >
            <p className="text-sm font-medium text-[#5C635E]">{stat.label}</p>
            <p
              className={`tabular-nums-strict mt-2 font-serif text-3xl font-semibold ${stat.accent}`}
            >
              {stat.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Kotak "Perlu Diperhatikan" */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pengingat Cek Ulang (>30 hari) */}
        <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#FBF3E0] text-[#D99B26]">
                <AlertTriangle className="size-4.5" />
              </span>
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1F2421]">
                  Pengingat Cek Ulang (&gt;30 Hari)
                </h2>
                <p className="text-xs text-[#5C635E]">
                  Konfirmasi ke pemilik agar data di website tetap jujur.
                </p>
              </div>
            </div>
            <span className="tabular-nums-strict rounded-full bg-[#FBF3E0] px-2.5 py-0.5 text-xs font-semibold text-[#9A6B12]">
              {staleProperties.length} unit
            </span>
          </div>

          {staleProperties.length === 0 ? (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#F7F5F0] p-4 text-sm text-[#2F5D50]">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>Semua unit tersedia baru dicek dalam 30 hari terakhir.</span>
            </div>
          ) : (
            <div className="mt-5 space-y-3.5">
              {staleProperties.map((prop) => (
                <div
                  key={prop.id}
                  className="rounded-xl border border-[#E6E2D8] bg-[#F7F5F0] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-semibold text-[#1F2421]">
                        {prop.title}
                      </p>
                      <p className="tabular-nums-strict mt-0.5 text-xs text-[#5C635E]">
                        {prop.code} · {prop.district} ·{" "}
                        {formatRupiahShort(prop.price)} · Belum dicek{" "}
                        <strong className="text-[#9A6B12]">
                          {daysSince(prop.lastVerifiedAt)} hari
                        </strong>
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        verifyPropertyStillAvailable(prop.id);
                        toast.success(
                          `${prop.code} ditandai masih tersedia hari ini.`
                        );
                      }}
                      className="inline-flex h-9 items-center rounded-lg bg-[#2F5D50] px-3 text-xs font-semibold text-white hover:bg-[#244A40]"
                    >
                      Masih Ada
                    </button>
                    <Link
                      href={`/admin/listings/${prop.id}/edit`}
                      className="inline-flex h-9 items-center rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-semibold text-[#1F2421] hover:bg-[#EFECE6]"
                    >
                      Ubah Harga
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        updatePropertyStatus(prop.id, "SOLD");
                        toast.success(`${prop.code} diubah menjadi Terjual.`);
                      }}
                      className="inline-flex h-9 items-center rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-semibold text-[#6B726D] hover:bg-[#ECEEEB]"
                    >
                      Sudah Terjual
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Jadwal Survei Terdekat */}
        <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#2F5D50]/10 text-[#2F5D50]">
                <CalendarClock className="size-4.5" />
              </span>
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1F2421]">
                  Jadwal Survei Terdekat
                </h2>
                <p className="text-xs text-[#5C635E]">
                  Kirim shareloc tepat menjelang waktu bertemu pembeli.
                </p>
              </div>
            </div>
            <Link
              href="/admin/surveys"
              className="text-xs font-semibold text-[#2F5D50] hover:underline"
            >
              Lihat semua
            </Link>
          </div>

          {upcomingSurveys.length === 0 ? (
            <p className="mt-5 rounded-xl bg-[#F7F5F0] p-4 text-sm text-[#5C635E]">
              Belum ada jadwal survei yang akan datang.
            </p>
          ) : (
            <div className="mt-5 space-y-3.5">
              {upcomingSurveys.map((srv) => {
                const sharelocMsg = [
                  `Halo ${srv.buyerName}, ini konfirmasi lokasi survei rumah ${srv.propertyCode}:`,
                  srv.propertyTitle,
                  `Jadwal: ${formatDateTimeId(srv.scheduledAt)}`,
                  `Titik lokasi (shareloc): ${srv.exactMapsUrl}`,
                  "",
                  "Kabari jika sudah menuju lokasi ya.",
                ].join("\n");

                return (
                  <div
                    key={srv.id}
                    className="rounded-xl border border-[#E6E2D8] bg-[#F7F5F0] p-4"
                  >
                    <p className="text-[15px] font-semibold text-[#1F2421]">
                      {srv.buyerName} — {srv.propertyCode}
                    </p>
                    <p className="mt-0.5 text-sm text-[#5C635E]">
                      {srv.propertyTitle}
                    </p>
                    <p className="tabular-nums-strict mt-1.5 text-xs font-medium text-[#2F5D50]">
                      {formatDateTimeId(srv.scheduledAt)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={buildWhatsAppUrl(sharelocMsg, srv.buyerPhone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2F5D50] px-3 text-xs font-semibold text-white hover:bg-[#244A40]"
                      >
                        <MessageCircle className="size-3.5" />
                        <span>Kirim Shareloc WA</span>
                      </a>
                      <a
                        href={srv.exactMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-semibold text-[#1F2421] hover:bg-[#EFECE6]"
                      >
                        Buka Peta Asli
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
