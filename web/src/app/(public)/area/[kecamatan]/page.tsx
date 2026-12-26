import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { ListingCard } from "@/components/property/ListingCard";
import { siteConfig } from "@/config/site";
import { formatRupiahShort, generateSlug } from "@/lib/format";
import { propertyPublicService } from "@/services/property.service";

const AREA_DESCRIPTIONS: Record<string, string> = {
  bintaro:
    "Kawasan hunian tertata dengan akses commuter line, sekolah, fasilitas kesehatan, dan lingkungan yang ramah keluarga.",
  "pondok-aren":
    "Pilihan seimbang antara ketenangan area tempat tinggal dan akses mudah ke pintu tol menuju Jakarta Selatan.",
  ciputat:
    "Area berkembang dekat kampus dan jalur MRT Lebak Bulus, cocok bagi keluarga muda maupun pekerja komuter.",
  pamulang:
    "Harga hunian relatif lebih bersahabat dengan pilihan rumah baru dan second siap huni berlegalitas jelas.",
  serpong:
    "Lingkungan hijau dan cluster keluarga dengan akses cepat ke kawasan komersial serta tol Jakarta–Serpong.",
  "bsd-city":
    "Pusat hunian modern dekat perkantoran, universitas, dan fasilitas publik terintegrasi.",
  cinere:
    "Suasana sejuk dan tenang dengan koneksi langsung ke tol Depok–Antasari dan kawasan TB Simatupang.",
};

function findAreaNameBySlug(slug: string): string | undefined {
  return siteConfig.serviceAreas.find(
    (area) => generateSlug(area) === slug.toLowerCase()
  );
}

export function generateStaticParams() {
  return siteConfig.serviceAreas.map((area) => ({
    kecamatan: generateSlug(area),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ kecamatan: string }>;
}): Promise<Metadata> {
  const { kecamatan } = await params;
  const areaName = findAreaNameBySlug(kecamatan);
  if (!areaName) {
    return { title: "Area Tidak Ditemukan" };
  }
  return {
    title: `Rumah Dijual di ${areaName}`,
    description: `Daftar pilihan rumah siap huni di ${areaName} dengan informasi harga, luas, dan surat yang jelas.`,
  };
}

export default async function AreaPage({
  params,
}: {
  params: Promise<{ kecamatan: string }>;
}) {
  const { kecamatan } = await params;
  const areaName = findAreaNameBySlug(kecamatan);

  if (!areaName) {
    notFound();
  }

  const [areaListings, areaSold] = await Promise.all([
    propertyPublicService.list({ district: areaName, includeSold: false }),
    propertyPublicService
      .list({ district: areaName, includeSold: true })
      .then((all) => all.filter((p) => p.publicStatus === "SOLD")),
  ]);

  const prices = areaListings.map((p) => p.price);
  const avgPrice =
    prices.length > 0
      ? Math.round(prices.reduce((sum, v) => sum + v, 0) / prices.length)
      : null;
  const minPrice = prices.length > 0 ? Math.min(...prices) : null;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : null;

  const description =
    AREA_DESCRIPTIONS[kecamatan.toLowerCase()] ??
    `Koleksi rumah pilihan di kawasan ${areaName} yang telah dikonfirmasi langsung kepada pemilik.`;

  const otherAreas = siteConfig.serviceAreas.filter(
    (area) => generateSlug(area) !== kecamatan.toLowerCase()
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C635E] transition-colors hover:text-[#2F5D50]"
      >
        <ArrowLeft className="size-4" />
        <span>Kembali ke Beranda</span>
      </Link>

      {/* Header Area */}
      <div className="mt-5 rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#2F5D50]">
          <MapPin className="size-4" />
          <span>Koleksi Area</span>
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1F2421] sm:text-4xl">
          Rumah di {areaName}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#5C635E] sm:text-base">
          {description}
        </p>

        {/* Ringkasan Harga */}
        <div className="mt-6 grid gap-4 border-t border-[#E6E2D8] pt-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-[#5C635E]">Unit Tersedia</p>
            <p className="tabular-nums-strict mt-1 text-2xl font-bold text-[#1F2421]">
              {areaListings.length} unit
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5C635E]">
              Rata-rata Harga Tayang
            </p>
            <p className="tabular-nums-strict mt-1 text-2xl font-bold text-[#2F5D50]">
              {avgPrice ? formatRupiahShort(avgPrice) : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5C635E]">Kisaran Harga</p>
            <p className="tabular-nums-strict mt-1 text-lg font-semibold text-[#1F2421]">
              {minPrice && maxPrice
                ? minPrice === maxPrice
                  ? formatRupiahShort(minPrice)
                  : `${formatRupiahShort(minPrice)} – ${formatRupiahShort(maxPrice)}`
                : "Hubungi kami"}
            </p>
          </div>
        </div>
      </div>

      {/* Daftar Unit */}
      <section className="mt-10">
        <h2 className="font-serif text-2xl font-semibold text-[#1F2421]">
          Pilihan Tersedia di {areaName}
        </h2>

        {areaListings.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {areaListings.map((property) => (
              <ListingCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-[#E6E2D8] bg-white p-8 text-center">
            <p className="text-base font-semibold text-[#1F2421]">
              Saat ini belum ada unit tersedia di {areaName}.
            </p>
            <p className="mt-2 text-sm text-[#5C635E]">
              Titipkan kriteria rumah Anda agar kami langsung menghubungi saat
              ada unit baru masuk di area ini.
            </p>
            <Link
              href={`/request?district=${encodeURIComponent(areaName)}`}
              className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-[#2F5D50] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#244A40]"
            >
              Titip Cari di {areaName}
            </Link>
          </div>
        )}
      </section>

      {/* Unit Terjual di Area (jika ada) */}
      {areaSold.length > 0 && (
        <section className="mt-12">
          <h2 className="font-serif text-xl font-semibold text-[#1F2421]">
            Riwayat Terjual di {areaName}
          </h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {areaSold.map((property) => (
              <ListingCard key={property.id} property={property} />
            ))}
          </div>
        </section>
      )}

      {/* Tautan ke Area Lain */}
      <section className="mt-12 rounded-2xl border border-[#E6E2D8] bg-[#EFECE6]/50 p-6">
        <h2 className="text-sm font-semibold text-[#1F2421]">
          Jelajahi Area Lainnya
        </h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {otherAreas.map((area) => (
            <Link
              key={area}
              href={`/area/${generateSlug(area)}`}
              className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] bg-white px-4 text-sm font-medium text-[#1F2421] transition-colors hover:border-[#2F5D50] hover:text-[#2F5D50]"
            >
              {area}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
