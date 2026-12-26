"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatRupiahShort } from "@/lib/format";
import {
  PUBLIC_STATUS_LABELS,
  type PublicProperty,
} from "@/schemas/property.schema";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "cn";

export interface ListingCardProps {
  property: PublicProperty;
  showCompare?: boolean;
  isCompared?: boolean;
  onToggleCompare?: (property: PublicProperty) => void;
  className?: string;
}

const STATUS_BADGE_STYLES: Record<PublicProperty["publicStatus"], string> = {
  AVAILABLE: "bg-[#2F5D50] text-white",
  NEGOTIATION: "bg-[#FBF3E0] text-[#9A6B12] border border-[#D99B26]/35",
  SOLD: "bg-[#ECEEEB] text-[#6B726D] border border-[#6B726D]/20",
};

/**
 * Kartu properti publik — maksimal 4 informasi inti:
 * 1. Foto 4:3 (+ watermark tipis) + 1 badge status
 * 2. Harga ringkas & label (Nego/Nett)
 * 3. Nama & Area Kecamatan
 * 4. Ringkasan LT / LB / KT / KM
 */
export function ListingCard({
  property,
  showCompare = false,
  isCompared = false,
  onToggleCompare,
  className,
}: ListingCardProps) {
  const isSold = property.publicStatus === "SOLD";
  const coverImage = property.images[0];

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-[#E6E2D8] bg-white transition-shadow duration-250 hover:shadow-[0_8px_24px_-12px_rgba(31,36,33,0.12)]",
        className
      )}
    >
      {/* 1. Foto 4:3 + 1 badge status */}
      <Link
        href={`/rumah/${property.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[#EFECE6]"
      >
        <Image
          src={coverImage}
          alt={property.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={cn(
            "object-cover transition-transform duration-250 ease-out group-hover:scale-[1.03]",
            isSold && "opacity-80 grayscale-[20%]"
          )}
        />
        {/* Watermark visual tipis */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 bottom-2.5 text-right text-[11px] font-medium tracking-wide text-white/75 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
        >
          {siteConfig.brandName}
        </span>
        {/* Badge status tunggal */}
        <span
          className={cn(
            "absolute top-3 left-3 inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold shadow-xs",
            STATUS_BADGE_STYLES[property.publicStatus]
          )}
        >
          {PUBLIC_STATUS_LABELS[property.publicStatus]}
        </span>
      </Link>

      {/* Isi kartu (3 informasi inti berikutnya) */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* 2. Harga & label Nego/Nett */}
        <div className="flex items-baseline justify-between gap-2">
          <p className="tabular-nums-strict text-xl font-bold tracking-tight text-[#1F2421]">
            {isSold ? "Sudah Terjual" : formatRupiahShort(property.price)}
          </p>
          {!isSold && (
            <span className="shrink-0 rounded bg-[#EFECE6] px-2 py-0.5 text-xs font-medium text-[#5C635E]">
              {property.priceType === "NEGO" ? "Nego" : "Nett"}
            </span>
          )}
        </div>

        {/* 3. Nama & Area Kecamatan */}
        <Link
          href={`/rumah/${property.slug}`}
          className="mt-2.5 block focus:outline-none"
        >
          <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold text-[#1F2421] transition-colors group-hover:text-[#2F5D50] sm:text-base">
            {property.title}
          </h3>
        </Link>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#5C635E]">
          <MapPin className="size-3.5 shrink-0 text-[#C47A4B]" />
          <span className="truncate">
            {property.district}, {property.city}
          </span>
        </p>

        {/* 4. Ringkasan LT / LB / KT / KM */}
        <div className="mt-auto pt-4">
          <div className="tabular-nums-strict flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E6E2D8] pt-3 text-sm text-[#5C635E]">
            <span>
              <strong className="font-semibold text-[#1F2421]">LT</strong>{" "}
              {property.landArea} m²
            </span>
            <span aria-hidden="true" className="text-[#E6E2D8]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[#1F2421]">LB</strong>{" "}
              {property.buildingArea} m²
            </span>
            <span aria-hidden="true" className="text-[#E6E2D8]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[#1F2421]">KT</strong>{" "}
              {property.bedrooms}
            </span>
            <span aria-hidden="true" className="text-[#E6E2D8]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[#1F2421]">KM</strong>{" "}
              {property.bathrooms}
            </span>
          </div>

          {showCompare && onToggleCompare && !isSold && (
            <label className="mt-3 flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#F7F5F0] px-3 py-2 text-sm font-medium text-[#1F2421] transition-colors hover:bg-[#EFECE6]">
              <Checkbox
                checked={isCompared}
                onCheckedChange={() => onToggleCompare(property)}
              />
              <span>Bandingkan unit ini</span>
            </label>
          )}
        </div>
      </div>
    </article>
  );
}
