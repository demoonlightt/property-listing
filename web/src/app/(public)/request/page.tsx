import { Suspense } from "react";
import type { Metadata } from "next";
import { BuyerRequestForm } from "@/components/property/BuyerRequestForm";
import { Skeleton } from "@/components/ui/skeleton";
import { propertyPublicService } from "@/services/property.service";

export const metadata: Metadata = {
  title: "Titip Cari Rumah",
  description:
    "Sampaikan area, budget, dan kebutuhan rumah Anda. Kami bantu carikan pilihan yang sesuai dan memberi kabar saat ada unit baru.",
};

async function RequestFormLoader({
  searchParams,
}: {
  searchParams: Promise<{ district?: string; maxBudget?: string }>;
}) {
  const [params, catalog] = await Promise.all([
    searchParams,
    propertyPublicService.list({ includeSold: false }),
  ]);

  const parsedBudget = params.maxBudget
    ? Number.parseInt(params.maxBudget, 10)
    : undefined;

  return (
    <BuyerRequestForm
      catalog={catalog}
      initialDistrict={params.district}
      initialMaxBudget={
        parsedBudget && Number.isFinite(parsedBudget) ? parsedBudget : undefined
      }
    />
  );
}

export default function RequestPage({
  searchParams,
}: {
  searchParams: Promise<{ district?: string; maxBudget?: string }>;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#2F5D50]">
          Titip Cari Rumah
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1F2421] sm:text-4xl">
          Ceritakan rumah yang sedang Anda cari
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#5C635E] sm:text-base">
          Cukup luangkan 1 menit untuk mengisi kriteria utama. Setelah dikirim,
          Anda langsung melihat unit yang cocok di katalog saat ini.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4 rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8">
            <Skeleton className="h-11 w-full bg-[#EFECE6]" />
            <Skeleton className="h-11 w-full bg-[#EFECE6]" />
            <Skeleton className="h-24 w-full bg-[#EFECE6]" />
            <Skeleton className="h-12 w-full bg-[#EFECE6]" />
          </div>
        }
      >
        <RequestFormLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
