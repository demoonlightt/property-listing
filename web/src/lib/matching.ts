import type { BuyerRequest } from "@/schemas/buyer.schema";
import type { PublicProperty } from "@/schemas/property.schema";
import type { RejectionReason } from "@/schemas/survey.schema";

export interface MatchResult<T> {
  item: T;
  score: number;
  reasons: string[];
  tradeOffs: string[];
}

/**
 * Rekomendasi rumah mirip berdasarkan harga (±20%), area/kecamatan, dan jumlah kamar.
 * Dapat mengecualikan titik masalah dari alasan penolakan survei.
 */
export function findSimilarProperties(
  target: PublicProperty,
  candidates: PublicProperty[],
  options?: {
    rejectionReasons?: RejectionReason[];
    limit?: number;
  }
): MatchResult<PublicProperty>[] {
  const limit = options?.limit ?? 3;
  const reasonsToFix = new Set(options?.rejectionReasons ?? []);

  const results: MatchResult<PublicProperty>[] = candidates
    .filter((item) => item.id !== target.id && item.publicStatus === "AVAILABLE")
    .map((item) => {
      let score = 0;
      const reasons: string[] = [];
      const tradeOffs: string[] = [];

      const priceDiffRatio = Math.abs(item.price - target.price) / target.price;
      if (reasonsToFix.has("HARGA_KEMAHALAN")) {
        if (item.price < target.price) {
          score += 35;
          reasons.push("Harga lebih ringan dari unit sebelumnya");
        } else {
          tradeOffs.push("Harga masih lebih tinggi dari unit sebelumnya");
        }
      } else if (priceDiffRatio <= 0.2) {
        score += 35;
        reasons.push("Rentang harga sebanding (±20%)");
      } else if (priceDiffRatio <= 0.35) {
        score += 18;
      } else {
        tradeOffs.push("Rentang harga cukup berbeda");
      }

      if (item.district.toLowerCase() === target.district.toLowerCase()) {
        if (!reasonsToFix.has("LOKASI_JAUH")) {
          score += 30;
          reasons.push(`Satu area di ${item.district}`);
        }
      } else if (item.city.toLowerCase() === target.city.toLowerCase()) {
        score += 14;
        if (reasonsToFix.has("LOKASI_JAUH")) {
          reasons.push(`Alternatif area ${item.district}`);
        } else {
          tradeOffs.push(`Area berbeda (${item.district})`);
        }
      }

      if (reasonsToFix.has("KAMAR_KURANG")) {
        if (item.bedrooms > target.bedrooms) {
          score += 25;
          reasons.push(`Lebih lega (${item.bedrooms} kamar tidur)`);
        }
      } else if (item.bedrooms === target.bedrooms) {
        score += 20;
        reasons.push(`${item.bedrooms} kamar tidur`);
      } else if (item.bedrooms > target.bedrooms) {
        score += 15;
        reasons.push(`Kamar lebih banyak (${item.bedrooms} KT)`);
      } else {
        tradeOffs.push(`Kamar lebih sedikit (${item.bedrooms} KT)`);
      }

      if (reasonsToFix.has("AKSES_SEMPIT")) {
        if (item.roadAccess === "2_MOBIL" || item.roadAccess === "JALAN_UTAMA") {
          score += 25;
          reasons.push("Akses jalan lega (2 mobil / utama)");
        }
      } else if (item.roadAccess === target.roadAccess) {
        score += 10;
      }

      if (reasonsToFix.has("KONDISI_SURAT")) {
        if (item.certificate === "SHM" && item.buildingPermit === "PBG") {
          score += 20;
          reasons.push("Legalitas SHM + PBG lengkap");
        }
      }

      return { item, score, reasons, tradeOffs };
    });

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

/**
 * Mencocokkan satu buyer request dengan daftar unit AVAILABLE.
 */
export function matchPropertiesForBuyer(
  buyer: BuyerRequest,
  properties: PublicProperty[]
): MatchResult<PublicProperty>[] {
  const available = properties.filter((p) => p.publicStatus === "AVAILABLE");

  const matched = available
    .map((item) => {
      let score = 0;
      const reasons: string[] = [];
      const tradeOffs: string[] = [];

      const areaMatch = buyer.preferredDistricts.some(
        (d) => d.toLowerCase() === item.district.toLowerCase()
      );
      if (areaMatch) {
        score += 35;
        reasons.push(`Sesuai area ${item.district}`);
      } else {
        tradeOffs.push(`Di luar area utama (${item.district})`);
      }

      if (item.price <= buyer.maxBudget) {
        if (!buyer.minBudget || item.price >= buyer.minBudget) {
          score += 35;
          reasons.push("Masuk rentang budget");
        } else {
          score += 20;
          reasons.push("Di bawah batas budget maksimal");
        }
      } else if (item.price <= buyer.maxBudget * 1.1) {
        score += 12;
        tradeOffs.push("Sedikit di atas budget (potensi nego)");
      } else {
        return null;
      }

      if (item.bedrooms >= buyer.minBedrooms) {
        score += 20;
        reasons.push(`${item.bedrooms} kamar tidur`);
      } else {
        tradeOffs.push(`Kamar kurang (${item.bedrooms} dari ${buyer.minBedrooms} KT)`);
      }

      if (buyer.mustHaveTwoCarAccess) {
        if (item.roadAccess === "2_MOBIL" || item.roadAccess === "JALAN_UTAMA") {
          score += 15;
          reasons.push("Akses masuk 2 mobil");
        } else {
          score -= 10;
          tradeOffs.push("Akses jalan bukan 2 mobil");
        }
      }

      if (score < 40) return null;

      return { item, score, reasons, tradeOffs };
    })
    .filter((x): x is MatchResult<PublicProperty> => x !== null);

  return matched.sort((a, b) => b.score - a.score);
}

/**
 * Mencari daftar buyer request yang relevan saat harga sebuah rumah diturunkan.
 */
export function findBuyersInterestedInPriceDrop(
  property: PublicProperty,
  buyers: BuyerRequest[]
): BuyerRequest[] {
  return buyers.filter((buyer) => {
    const inArea = buyer.preferredDistricts.some(
      (d) => d.toLowerCase() === property.district.toLowerCase()
    );
    const affordable = property.price <= buyer.maxBudget * 1.1;
    return inArea && affordable;
  });
}
