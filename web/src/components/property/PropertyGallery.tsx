"use client";

import { useState } from "react";
import Image from "next/image";
import { CalendarCheck, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatDateId } from "@/lib/format";
import {
  PUBLIC_STATUS_LABELS,
  type PublicPropertyStatus,
} from "@/schemas/property.schema";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "cn";

const STATUS_STYLE: Record<PublicPropertyStatus, string> = {
  AVAILABLE: "bg-[#2F5D50] text-white",
  NEGOTIATION: "bg-[#FBF3E0] text-[#9A6B12] border border-[#D99B26]/35",
  SOLD: "bg-[#ECEEEB] text-[#6B726D]",
};

export function PropertyGallery({
  images,
  title,
  publicStatus,
  lastVerifiedAt,
}: {
  images: string[];
  title: string;
  publicStatus: PublicPropertyStatus;
  lastVerifiedAt: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeImages = images.length > 0 ? images : [];
  const currentImage = safeImages[activeIndex] ?? safeImages[0];

  function prev() {
    setActiveIndex((i) => (i === 0 ? safeImages.length - 1 : i - 1));
  }

  function next() {
    setActiveIndex((i) => (i === safeImages.length - 1 ? 0 : i + 1));
  }

  return (
    <div>
      {/* Main Image */}
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E6E2D8] bg-[#EFECE6] sm:aspect-[16/10]">
        {currentImage && (
          <Image
            src={currentImage}
            alt={`${title} — foto ${activeIndex + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="cursor-zoom-in object-cover"
            onClick={() => setLightboxOpen(true)}
          />
        )}

        {/* Watermark */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-3 text-xs font-medium tracking-wide text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
        >
          {siteConfig.brandName}
        </span>

        {/* Top badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold shadow-xs",
              STATUS_STYLE[publicStatus]
            )}
          >
            {PUBLIC_STATUS_LABELS[publicStatus]}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 text-xs font-medium text-[#1F2421] shadow-xs backdrop-blur-xs">
            <CalendarCheck className="size-3.5 text-[#2F5D50]" />
            <span>Terakhir dicek {formatDateId(lastVerifiedAt)}</span>
          </span>
        </div>

        {/* Lightbox trigger */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Perbesar foto"
          className="absolute right-3.5 top-3.5 inline-flex size-9 items-center justify-center rounded-lg bg-white/90 text-[#1F2421] shadow-xs transition-colors hover:bg-white"
        >
          <Expand className="size-4" />
        </button>

        {/* Prev/Next controls when > 1 photo */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Foto sebelumnya"
              className="absolute top-1/2 left-3 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1F2421] shadow-xs transition-opacity hover:bg-white"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Foto berikutnya"
              className="absolute top-1/2 right-3 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1F2421] shadow-xs transition-opacity hover:bg-white"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {safeImages.length > 1 && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg border-2 bg-[#EFECE6] transition-all",
                idx === activeIndex
                  ? "border-[#2F5D50] opacity-100"
                  : "border-transparent opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={img}
                alt={`Thumbnail ${idx + 1}`}
                fill
                sizes="100px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl border-[#E6E2D8] bg-[#1F2421] p-3 text-white sm:p-4">
          <DialogTitle className="sr-only">Galeri Foto — {title}</DialogTitle>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg sm:aspect-[16/10]">
            {currentImage && (
              <Image
                src={currentImage}
                alt={`${title} — tampilan penuh`}
                fill
                sizes="90vw"
                className="object-contain"
              />
            )}
          </div>
          {safeImages.length > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-white/80">
              <button
                type="button"
                onClick={prev}
                className="rounded-lg border border-white/20 px-3 py-1.5 hover:bg-white/10"
              >
                ← Sebelumnya
              </button>
              <span className="tabular-nums-strict">
                {activeIndex + 1} / {safeImages.length}
              </span>
              <button
                type="button"
                onClick={next}
                className="rounded-lg border border-white/20 px-3 py-1.5 hover:bg-white/10"
              >
                Berikutnya →
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
