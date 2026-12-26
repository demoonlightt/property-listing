import { siteConfig } from "@/config/site";

/**
 * Format angka ke Rupiah penuh, contoh: Rp 850.000.000
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

/**
 * Format angka Rupiah ringkas untuk kartu properti, contoh: Rp 850 jt / Rp 1,25 M
 */
export function formatRupiahShort(amount: number): string {
  if (amount >= 1_000_000_000) {
    const billions = amount / 1_000_000_000;
    const formatted = new Intl.NumberFormat("id-ID", {
      minimumFractionDigits: billions % 1 === 0 ? 0 : 1,
      maximumFractionDigits: 2,
    }).format(billions);
    return `Rp ${formatted} M`;
  }

  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    const formatted = new Intl.NumberFormat("id-ID", {
      minimumFractionDigits: 0,
      maximumFractionDigits: millions % 1 === 0 ? 0 : 1,
    }).format(millions);
    return `Rp ${formatted} jt`;
  }

  return formatRupiah(amount);
}

/**
 * Format tanggal ke Bahasa Indonesia yang ramah dibaca, contoh: 12 Nov 2026
 */
export function formatDateId(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Format tanggal dan jam untuk jadwal survei, contoh: Sab, 28 Des 2026 · 10.00 WIB
 */
export function formatDateTimeId(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";
  const datePart = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(date)
    .replace(":", ".");
  return `${datePart} · ${timePart} WIB`;
}

/**
 * Menghitung selisih hari dari tanggal tertentu ke hari ini (untuk pengingat 30 hari).
 */
export function daysSince(dateInput: string | Date): number {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * Membuat slug URL yang bersih dan ramah SEO.
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Normalisasi nomor WA ke format internasional 628...
 */
export function normalizeWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

/**
 * Builder tautan https://wa.me/... dengan pesan ter-encode otomatis.
 */
export function buildWhatsAppUrl(
  message: string,
  targetPhone: string = siteConfig.whatsappNumber
): string {
  const phone = normalizeWhatsAppNumber(targetPhone);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Template pesan WhatsApp untuk tanya / jadwal survei unit.
 */
export function buildPropertyInquiryWaUrl(params: {
  code: string;
  title: string;
  price: number;
  slug: string;
  customNote?: string;
}): string {
  const url = `${siteConfig.siteUrl}/rumah/${params.slug}`;
  const lines = [
    `Halo ${siteConfig.brandName}, saya tertarik dengan rumah berikut:`,
    `Kode Unit: ${params.code}`,
    `Nama: ${params.title}`,
    `Harga Tayang: ${formatRupiah(params.price)}`,
    `Link: ${url}`,
    "",
    params.customNote ?? "Saya ingin menanyakan ketersediaan dan mengatur jadwal survei.",
  ];
  return buildWhatsAppUrl(lines.join("\n"));
}
