import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, ShieldCheck } from "lucide-react";
import { KprCalculator } from "@/components/property/KprCalculator";
import {
  PropertyStickyActionCard,
  SimilarPropertiesSection,
} from "@/components/property/PropertyActionSection";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { RadiusMap } from "@/components/property/RadiusMap";
import { formatDateId, formatRupiah } from "@/lib/format";
import {
  FURNISH_LABELS,
  PROJECT_TYPE_LABELS,
  ROAD_ACCESS_LABELS,
  WATER_SOURCE_LABELS,
} from "@/schemas/property.schema";
import { propertyPublicService } from "@/services/property.service";

export async function generateStaticParams() {
  const allPublic = await propertyPublicService.list({ includeSold: true });
  return allPublic.map((property) => ({
    slug: property.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await propertyPublicService.getBySlug(slug);
  if (!property) {
    return { title: "Properti Tidak Ditemukan" };
  }
  return {
    title: `${property.title} (${property.code})`,
    description: `${property.district}, ${property.city} — LT ${property.landArea} m², LB ${property.buildingArea} m², ${property.bedrooms} KT, ${property.certificate}.`,
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [property, allPublic] = await Promise.all([
    propertyPublicService.getBySlug(slug),
    propertyPublicService.list({ includeSold: false }),
  ]);

  if (!property) {
    notFound();
  }

  const specs = [
    { label: "Luas Tanah", value: `${property.landArea} m²`, numeric: true },
    {
      label: "Luas Bangunan",
      value: `${property.buildingArea} m²`,
      numeric: true,
    },
    {
      label: "Dimensi",
      value: property.dimensions ?? "—",
      numeric: true,
    },
    {
      label: "Kamar Tidur / Mandi",
      value: `${property.bedrooms} KT / ${property.bathrooms} KM`,
      numeric: true,
    },
    { label: "Jumlah Lantai", value: `${property.floors} Lantai`, numeric: true },
    { label: "Carport", value: `${property.carport} Mobil`, numeric: true },
    { label: "Interior / Furnish", value: FURNISH_LABELS[property.furnish] },
    { label: "Jenis Projek", value: PROJECT_TYPE_LABELS[property.projectType] },
    {
      label: "Daya Listrik",
      value: `${property.electricity.toLocaleString("id-ID")} VA`,
      numeric: true,
    },
    { label: "Sumber Air", value: WATER_SOURCE_LABELS[property.waterSource] },
    { label: "Akses Jalan", value: ROAD_ACCESS_LABELS[property.roadAccess] },
    {
      label: "Riwayat Banjir",
      value: property.floodFree
        ? "Bebas banjir"
        : (property.floodNote ?? "Perlu dikonfirmasi"),
    },
    { label: "Arah Hadap", value: property.facing },
    {
      label: "Sertifikat",
      value: property.certificate,
    },
    {
      label: "Izin Bangunan",
      value: property.buildingPermit,
    },
    {
      label: "Status Harga",
      value: property.priceType === "NEGO" ? "Bisa Nego" : "Nett",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-6 sm:py-10 lg:pb-16">
      <Link
        href="/rumah"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C635E] transition-colors hover:text-[#2F5D50]"
      >
        <ArrowLeft className="size-4" />
        <span>Kembali ke Katalog</span>
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        {/* Left main column */}
        <div className="space-y-8 lg:col-span-8">
          <PropertyGallery
            images={property.images}
            title={property.title}
            publicStatus={property.publicStatus}
            lastVerifiedAt={property.lastVerifiedAt}
          />

          {/* Title & Area */}
          <div>
            <p className="flex items-center gap-1.5 text-sm font-medium text-[#C47A4B]">
              <MapPin className="size-4" />
              <span>
                {property.district}, {property.city}
              </span>
              <span className="text-[#E6E2D8]">·</span>
              <span className="tabular-nums-strict text-[#5C635E]">
                Kode {property.code}
              </span>
            </p>
            <h1 className="mt-2 font-serif text-2xl leading-snug font-semibold tracking-tight text-[#1F2421] sm:text-4xl">
              {property.title}
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#5C635E] sm:text-base">
              {property.description}
            </p>

            {property.features.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {property.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center rounded-full border border-[#E6E2D8] bg-white px-3 py-1 text-xs font-medium text-[#1F2421]"
                  >
                    {feat}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Kartu Spesifikasi Jujur */}
          <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-7">
            <h2 className="font-serif text-xl font-semibold text-[#1F2421] sm:text-2xl">
              Spesifikasi & Legalitas
            </h2>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="border-b border-[#E6E2D8]/80 pb-3"
                >
                  <dt className="text-xs text-[#5C635E]">{spec.label}</dt>
                  <dd
                    className={`mt-1 text-sm font-semibold text-[#1F2421] ${
                      spec.numeric ? "tabular-nums-strict" : ""
                    }`}
                  >
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>

            {property.priceHistory.length > 1 && (
              <div className="mt-6 rounded-xl bg-[#F7F5F0] p-4">
                <p className="text-xs font-semibold text-[#5C635E]">
                  Riwayat Penyesuaian Harga Tayang
                </p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {property.priceHistory.map((entry, idx) => (
                    <li
                      key={`${entry.date}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span className="text-[#5C635E]">
                        {formatDateId(entry.date)}
                        {entry.note ? ` — ${entry.note}` : ""}
                      </span>
                      <span className="tabular-nums-strict font-semibold text-[#1F2421]">
                        {formatRupiah(entry.price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Peta Radius Area Umum */}
          <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-7">
            <h2 className="font-serif text-xl font-semibold text-[#1F2421] sm:text-2xl">
              Perkiraan Area Lokasi
            </h2>
            <p className="mt-1.5 text-sm text-[#5C635E]">
              {property.areaLabel}
            </p>
            <div className="mt-4">
              <RadiusMap
                properties={[property]}
                singleUnit
                heightClassName="h-[320px]"
              />
            </div>
            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#F7F5F0] p-3.5 text-xs leading-relaxed text-[#5C635E]">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#2F5D50]" />
              <span>
                Titik lokasi tepat (shareloc Google Maps) dikirim via WhatsApp
                setelah jadwal survei dikonfirmasi untuk menjaga privasi pemilik
                rumah.
              </span>
            </div>
          </section>

          {/* Kalkulator KPR */}
          {property.publicStatus !== "SOLD" && (
            <KprCalculator initialPrice={property.price} />
          )}
        </div>

        {/* Right sticky action card */}
        <div className="lg:col-span-4">
          <PropertyStickyActionCard property={property} />
        </div>
      </div>

      {/* 3 Rekomendasi Rumah Mirip (full width below grid) */}
      <SimilarPropertiesSection
        property={property}
        allCandidates={allPublic}
      />
    </div>
  );
}
