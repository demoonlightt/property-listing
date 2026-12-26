import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogClient } from "@/components/property/CatalogClient";
import { Skeleton } from "@/components/ui/skeleton";
import type { CertificateType } from "@/schemas/property.schema";
import { propertyPublicService } from "@/services/property.service";

export const metadata: Metadata = {
  title: "Katalog Rumah",
  description:
    "Jelajahi daftar rumah siap huni lengkap dengan filter harga, area, luas tanah/bangunan, sertifikat, dan peta radius umum.",
};

async function CatalogLoader({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    district?: string;
    minPrice?: string;
    maxPrice?: string;
    certificate?: string;
  }>;
}) {
  const params = await searchParams;
  const minPrice = params.minPrice
    ? Number.parseInt(params.minPrice, 10)
    : undefined;
  const maxPrice = params.maxPrice
    ? Number.parseInt(params.maxPrice, 10)
    : undefined;
  const cert =
    params.certificate &&
    ["SHM", "HGB", "AJB", "PPJB"].includes(params.certificate)
      ? (params.certificate as CertificateType)
      : undefined;

  const initialProperties = await propertyPublicService.list({
    includeSold: false,
    sortBy: "newest",
  });

  return (
    <CatalogClient
      initialProperties={initialProperties}
      initialQuery={params.q ?? ""}
      initialDistrict={params.district ?? "ALL"}
      initialMinPrice={
        minPrice && Number.isFinite(minPrice) ? minPrice : undefined
      }
      initialMaxPrice={
        maxPrice && Number.isFinite(maxPrice) ? maxPrice : undefined
      }
      initialCertificate={cert}
    />
  );
}

export default function RumahCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    district?: string;
    minPrice?: string;
    maxPrice?: string;
    certificate?: string;
  }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
          <Skeleton className="h-10 w-56 bg-[#EFECE6]" />
          <Skeleton className="h-32 w-full rounded-2xl bg-[#EFECE6]" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[340px] rounded-xl bg-[#EFECE6]" />
            ))}
          </div>
        </div>
      }
    >
      <CatalogLoader searchParams={searchParams} />
    </Suspense>
  );
}
