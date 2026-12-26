import { siteConfig } from "@/config/site";
import { formatRupiahShort } from "@/lib/format";
import { calculateKpr } from "@/lib/kpr";
import type { PublicProperty } from "@/schemas/property.schema";
import { propertyPublicService } from "@/services/property.service";

export interface ChatRecommendation {
  property: PublicProperty;
  reasons: string[];
  tradeOffs: string[];
}

export interface ChatSearchResponse {
  reply: string;
  recommendations: ChatRecommendation[];
  suggestedCriteria?: {
    district?: string;
    maxBudget?: number;
  };
}

function parseBudgetFromChat(text: string): number | undefined {
  const mMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(?:miliar|milyar|m\b)/i);
  if (mMatch) {
    const val = Number.parseFloat(mMatch[1].replace(",", "."));
    if (Number.isFinite(val) && val > 0) return Math.round(val * 1_000_000_000);
  }
  const jtMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(?:juta|jt)\b/i);
  if (jtMatch) {
    const val = Number.parseFloat(jtMatch[1].replace(",", "."));
    if (Number.isFinite(val) && val > 0) return Math.round(val * 1_000_000);
  }
  return undefined;
}

/**
 * Layanan pencarian pintar berbasis bahasa alami (mock keyword parser lokal).
 * Dilarang mengarang unit: hanya mengembalikan properti asli dari propertyPublicService.
 */
export const chatService = {
  async search(query: string): Promise<ChatSearchResponse> {
    const raw = query.trim();
    const lower = raw.toLowerCase();

    const available = await propertyPublicService.list({
      includeSold: false,
    });

    // Jika user menanyakan simulasi DP untuk harga tertentu
    if (/\bdp\b|uang\s*muka|cicilan/i.test(lower)) {
      const targetPrice = parseBudgetFromChat(lower) ?? 1_000_000_000;
      const sim = calculateKpr({
        propertyPrice: targetPrice,
        downPaymentPercent: 20,
        tenorYears: 15,
        promoRateAnnual: 5.5,
        floatingRateAnnual: 10.5,
      });

      const nearBudget = available
        .filter((p) => p.price <= targetPrice * 1.15)
        .sort(
          (a, b) =>
            Math.abs(a.price - targetPrice) - Math.abs(b.price - targetPrice)
        )
        .slice(0, 3)
        .map((property) => ({
          property,
          reasons: [`Harga ${formatRupiahShort(property.price)} dekat target Anda`],
          tradeOffs:
            property.price > targetPrice
              ? ["Sedikit di atas nominal simulasi (bisa dicek opsi nego)"]
              : [],
        }));

      return {
        reply: `Untuk rumah ${formatRupiahShort(targetPrice)} dengan DP 20% (${formatRupiahShort(
          sim.upfrontCosts.downPaymentAmount
        )}) dan tenor 15 tahun, estimasi cicilan awal sekitar ${formatRupiahShort(
          sim.promoMonthlyPayment
        )}/bulan (promo 5,5%) dan total biaya awal termasuk perkiraan pajak/notaris sekitar ${formatRupiahShort(
          sim.upfrontCosts.totalEstimatedUpfront
        )}. Berikut unit yang paling mendekati:`,
        recommendations: nearBudget,
        suggestedCriteria: { maxBudget: targetPrice },
      };
    }

    const maxBudget = parseBudgetFromChat(lower);
    const ktMatch = lower.match(/(\d+)\s*(?:kt|kamar)/);
    const minBedrooms = ktMatch ? Number.parseInt(ktMatch[1], 10) : undefined;
    const needsTwoCars = /2\s*mobil|dua\s*mobil/i.test(lower);
    const needsShm = /\bshm\b/i.test(lower);
    const needsReady = /siap\s*huni|ready/i.test(lower);
    const matchedDistrict = siteConfig.serviceAreas.find((area) =>
      lower.includes(area.toLowerCase())
    );

    const scored = available
      .map((property) => {
        let score = 0;
        const reasons: string[] = [];
        const tradeOffs: string[] = [];

        if (matchedDistrict) {
          if (property.district.toLowerCase() === matchedDistrict.toLowerCase()) {
            score += 40;
            reasons.push(`Berada di ${property.district}`);
          } else {
            tradeOffs.push(`Berada di area ${property.district}`);
          }
        }

        if (maxBudget) {
          if (property.price <= maxBudget) {
            score += 35;
            reasons.push(`Masuk budget (≤ ${formatRupiahShort(maxBudget)})`);
          } else if (property.price <= maxBudget * 1.1) {
            score += 12;
            tradeOffs.push("Sedikit di atas budget (potensi nego)");
          } else {
            return null;
          }
        }

        if (minBedrooms) {
          if (property.bedrooms >= minBedrooms) {
            score += 20;
            reasons.push(`${property.bedrooms} kamar tidur`);
          } else {
            tradeOffs.push(`Hanya ${property.bedrooms} KT (kurang dari ${minBedrooms})`);
          }
        }

        if (needsTwoCars) {
          if (
            property.roadAccess === "2_MOBIL" ||
            property.roadAccess === "JALAN_UTAMA"
          ) {
            score += 20;
            reasons.push("Akses masuk 2 mobil");
          } else {
            tradeOffs.push("Akses jalan bukan 2 mobil");
          }
        }

        if (needsShm) {
          if (property.certificate === "SHM") {
            score += 15;
            reasons.push("Legalitas SHM");
          } else {
            tradeOffs.push(`Sertifikat ${property.certificate}`);
          }
        }

        if (needsReady) {
          score += 5;
          reasons.push("Status siap huni");
        }

        if (reasons.length === 0) {
          score += 10;
          reasons.push(`Unit aktif di ${property.district}`);
        }

        return { property, score, reasons, tradeOffs };
      })
      .filter((x): x is { property: PublicProperty; score: number; reasons: string[]; tradeOffs: string[] } => x !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (scored.length === 0) {
      return {
        reply:
          "Saat ini belum ada unit di katalog yang masuk dengan kriteria tersebut. Anda bisa menyimpan kriteria ini sebagai Titip Cari agar kami langsung mengabari saat ada rumah baru masuk.",
        recommendations: [],
        suggestedCriteria: {
          district: matchedDistrict,
          maxBudget,
        },
      };
    }

    const summaryParts: string[] = [];
    if (matchedDistrict) summaryParts.push(`area ${matchedDistrict}`);
    if (maxBudget) summaryParts.push(`budget ≤ ${formatRupiahShort(maxBudget)}`);
    if (minBedrooms) summaryParts.push(`minimal ${minBedrooms} kamar`);
    if (needsTwoCars) summaryParts.push("akses 2 mobil");
    if (needsShm) summaryParts.push("SHM");

    const reply =
      summaryParts.length > 0
        ? `Berikut ${scored.length} pilihan asli dari katalog yang paling sesuai untuk ${summaryParts.join(", ")}:`
        : `Berikut ${scored.length} pilihan rumah aktif di katalog yang bisa Anda pertimbangkan:`;

    return {
      reply,
      recommendations: scored.map(({ property, reasons, tradeOffs }) => ({
        property,
        reasons,
        tradeOffs,
      })),
      suggestedCriteria: {
        district: matchedDistrict,
        maxBudget,
      },
    };
  },
};
