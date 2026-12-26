"use client";

import Image from "next/image";
import Link from "next/link";
import { Scale, Trash2, X } from "lucide-react";
import { formatRupiahShort } from "@/lib/format";
import {
  ROAD_ACCESS_LABELS,
  type PublicProperty,
} from "@/schemas/property.schema";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function CompareDrawer({
  items,
  open,
  onOpenChange,
  onRemove,
  onClear,
}: {
  items: PublicProperty[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[85vh] overflow-y-auto border-t border-[#E6E2D8] bg-[#F7F5F0] p-0"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
          <SheetHeader className="flex flex-row items-center justify-between gap-4 border-b border-[#E6E2D8] p-0 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#2F5D50]/10 text-[#2F5D50]">
                <Scale className="size-4.5" />
              </span>
              <SheetTitle className="font-serif text-xl font-semibold text-[#1F2421]">
                Bandingkan Rumah ({items.length}/3)
              </SheetTitle>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="mr-8 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#5C635E] transition-colors hover:text-[#B84A39]"
              >
                <Trash2 className="size-3.5" />
                <span>Kosongkan</span>
              </button>
            )}
          </SheetHeader>

          {items.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#5C635E]">
              Pilih maksimal 3 rumah dari katalog untuk membandingkan harga dan
              spesifikasinya secara berdampingan.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto pb-2">
              <table className="w-full min-w-[600px] border-separate border-spacing-x-3 text-left text-sm">
                <thead>
                  <tr>
                    <th className="w-36 pb-3 text-xs font-semibold text-[#5C635E]">
                      Spesifikasi
                    </th>
                    {items.map((item) => (
                      <th
                        key={item.id}
                        className="w-56 rounded-t-xl border border-b-0 border-[#E6E2D8] bg-white p-3 align-top"
                      >
                        <div className="relative mb-2.5 aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#EFECE6]">
                          <Image
                            src={item.images[0]}
                            alt={item.title}
                            fill
                            sizes="240px"
                            className="object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            aria-label={`Hapus ${item.title} dari perbandingan`}
                            className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-white/90 text-[#1F2421] shadow-xs hover:bg-white"
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                        <Link
                          href={`/rumah/${item.slug}`}
                          className="line-clamp-2 text-sm font-semibold text-[#1F2421] hover:text-[#2F5D50]"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1 text-xs font-normal text-[#5C635E]">
                          {item.district}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    {
                      label: "Harga Tayang",
                      render: (p: PublicProperty) => (
                        <span className="tabular-nums-strict font-bold text-[#2F5D50]">
                          {formatRupiahShort(p.price)}{" "}
                          <span className="text-xs font-normal text-[#5C635E]">
                            ({p.priceType === "NEGO" ? "Nego" : "Nett"})
                          </span>
                        </span>
                      ),
                    },
                    {
                      label: "Luas Tanah / Bangunan",
                      render: (p: PublicProperty) => (
                        <span className="tabular-nums-strict">
                          LT {p.landArea} m² / LB {p.buildingArea} m²
                        </span>
                      ),
                    },
                    {
                      label: "Kamar Tidur / Mandi",
                      render: (p: PublicProperty) => (
                        <span className="tabular-nums-strict">
                          {p.bedrooms} KT / {p.bathrooms} KM
                        </span>
                      ),
                    },
                    {
                      label: "Sertifikat & Izin",
                      render: (p: PublicProperty) =>
                        `${p.certificate} / ${p.buildingPermit}`,
                    },
                    {
                      label: "Daya Listrik",
                      render: (p: PublicProperty) => (
                        <span className="tabular-nums-strict">
                          {p.electricity.toLocaleString("id-ID")} VA
                        </span>
                      ),
                    },
                    {
                      label: "Arah Hadap",
                      render: (p: PublicProperty) => p.facing,
                    },
                    {
                      label: "Akses Jalan",
                      render: (p: PublicProperty) =>
                        ROAD_ACCESS_LABELS[p.roadAccess],
                    },
                  ].map((row, idx, arr) => (
                    <tr key={row.label}>
                      <td className="border-t border-[#E6E2D8] py-3 text-xs font-semibold text-[#5C635E]">
                        {row.label}
                      </td>
                      {items.map((item) => (
                        <td
                          key={`${row.label}-${item.id}`}
                          className={`border-x border-t border-[#E6E2D8] bg-white px-3 py-3 text-sm text-[#1F2421] ${
                            idx === arr.length - 1
                              ? "rounded-b-xl border-b"
                              : ""
                          }`}
                        >
                          {row.render(item)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
