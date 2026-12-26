import { siteConfig } from "@/config/site";
import type { ParsedListingFields } from "@/schemas/draft.schema";

export interface ParseResult {
  parsed: ParsedListingFields;
  missingFields: string[];
}

function parsePriceToken(raw: string): number | undefined {
  const text = raw.toLowerCase();

  // Contoh: 1,2M / 1.25 miliar / 1.5m
  const billionMatch = text.match(
    /(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(?:miliar|milyar|m\b)/i
  );
  if (billionMatch) {
    const num = Number.parseFloat(billionMatch[1].replace(",", "."));
    if (Number.isFinite(num) && num > 0 && num < 500) {
      return Math.round(num * 1_000_000_000);
    }
  }

  // Contoh: 850jt / 750 juta / 920.5 jt
  const millionMatch = text.match(
    /(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(?:juta|jt)\b/i
  );
  if (millionMatch) {
    const num = Number.parseFloat(millionMatch[1].replace(",", "."));
    if (Number.isFinite(num) && num > 0) {
      return Math.round(num * 1_000_000);
    }
  }

  // Contoh: Rp 850.000.000
  const fullRpMatch = text.match(/rp\.?\s*(\d{1,3}(?:[.\s]\d{3}){2,})/i);
  if (fullRpMatch) {
    const digits = fullRpMatch[1].replace(/[.\s]/g, "");
    const num = Number.parseInt(digits, 10);
    if (Number.isFinite(num) && num >= 50_000_000) return num;
  }

  return undefined;
}

/**
 * Parser heuristik/regex lokal untuk memecah pesan mentah listing rumah Indonesia
 * menjadi objek terstruktur (siap dicek ulang Papa di form draft).
 */
export function parseRawListingText(rawText: string): ParseResult {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const parsed: ParsedListingFields = {};

  // Harga & tipe harga
  const price = parsePriceToken(text);
  if (price) parsed.price = price;

  if (/\bnett?\b/i.test(text)) {
    parsed.priceType = "NETT";
  } else if (/\bnego\b/i.test(text)) {
    parsed.priceType = "NEGO";
  }

  // Luas tanah & bangunan (LT 90, LT: 120m2, LB 110)
  const ltMatch = text.match(/\bLT\s*[:=]?\s*(\d+(?:[.,]\d+)?)/i);
  if (ltMatch) {
    parsed.landArea = Math.round(Number.parseFloat(ltMatch[1].replace(",", ".")));
  }

  const lbMatch = text.match(/\bLB\s*[:=]?\s*(\d+(?:[.,]\d+)?)/i);
  if (lbMatch) {
    parsed.buildingArea = Math.round(Number.parseFloat(lbMatch[1].replace(",", ".")));
  }

  // Kamar tidur & kamar mandi (KT 3, KM 2)
  const ktMatch = text.match(/\b(?:KT|kamar\s*tidur)\s*[:=]?\s*(\d+)/i);
  if (ktMatch) parsed.bedrooms = Number.parseInt(ktMatch[1], 10);

  const kmMatch = text.match(/\b(?:KM|kamar\s*mandi)\s*[:=]?\s*(\d+)/i);
  if (kmMatch) parsed.bathrooms = Number.parseInt(kmMatch[1], 10);

  // Daya listrik (2200 watt, 1300W, listrik 3500)
  const wattMatch =
    text.match(/(?:listrik|daya)\s*[:=]?\s*(\d{3,5})/i) ??
    text.match(/\b(900|1300|2200|3500|4400|5500|6600)\s*(?:w|watt|va)?\b/i);
  if (wattMatch) parsed.electricity = Number.parseInt(wattMatch[1], 10);

  // Sertifikat
  if (/\bSHM\b/i.test(text)) parsed.certificate = "SHM";
  else if (/\bHGB\b|\bSHGB\b/i.test(text)) parsed.certificate = "HGB";
  else if (/\bAJB\b/i.test(text)) parsed.certificate = "AJB";
  else if (/\bPPJB\b/i.test(text)) parsed.certificate = "PPJB";

  // Izin bangunan
  if (/\bPBG\b/i.test(text)) parsed.buildingPermit = "PBG";
  else if (/\bIMB\b/i.test(text)) parsed.buildingPermit = "IMB";

  // Tipe projek
  if (/\b(baru|gress|new|brand\s*new)\b/i.test(lower)) {
    parsed.projectType = "BARU";
  } else if (/\b(second|seken|bekas|siap\s*huni)\b/i.test(lower)) {
    parsed.projectType = "SECOND";
  }

  // Akses jalan
  if (/2\s*mobil|dua\s*mobil/i.test(lower)) {
    parsed.roadAccess = "2_MOBIL";
  } else if (/1\s*mobil|satu\s*mobil/i.test(lower)) {
    parsed.roadAccess = "1_MOBIL";
  } else if (/jalan\s*utama/i.test(lower)) {
    parsed.roadAccess = "JALAN_UTAMA";
  }

  // Area / Kecamatan dari konfigurasi layanan
  const foundDistrict = siteConfig.serviceAreas.find((area) =>
    lower.includes(area.toLowerCase())
  );
  if (foundDistrict) parsed.district = foundDistrict;

  // Owner phone & Google Maps shareloc
  const phoneMatch = text.match(/(?:\+62|62|0)8\d{7,12}/);
  if (phoneMatch) parsed.ownerPhone = phoneMatch[0];

  const mapsMatch = text.match(
    /https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.)?google\.com\/maps)[^\s]+/i
  );
  if (mapsMatch) parsed.exactMapsUrl = mapsMatch[0];

  // Nama owner jika ada pola "Owner: Pak Budi" / "Pemilik: Ibu Sari"
  const ownerMatch = text.match(
    /(?:owner|pemilik)\s*[:=-]\s*([A-Za-z.\s]{3,30})(?:\n|,|$)/i
  );
  if (ownerMatch) parsed.ownerName = ownerMatch[1].trim();

  // Judul diambil dari baris pertama yang cukup deskriptif
  const firstLine = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length >= 6);
  if (firstLine) {
    parsed.title = firstLine.replace(/^[*#\-–\s]+/, "").slice(0, 80);
  }

  const missingFields: string[] = [];
  if (!parsed.price) missingFields.push("Harga tayang");
  if (!parsed.landArea) missingFields.push("Luas tanah (LT)");
  if (!parsed.buildingArea) missingFields.push("Luas bangunan (LB)");
  if (!parsed.district) missingFields.push("Area / Kecamatan");
  if (!parsed.certificate) missingFields.push("Sertifikat");
  if (!parsed.ownerPhone) missingFields.push("Nomor pemilik (owner)");
  if (!parsed.exactMapsUrl) missingFields.push("Link shareloc Google Maps");

  return { parsed, missingFields };
}
