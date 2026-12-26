"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { CompareDrawer } from "@/components/property/CompareDrawer";
import { ListingCard } from "@/components/property/ListingCard";
import { RadiusMap } from "@/components/property/RadiusMap";
import { siteConfig } from "@/config/site";
import {
  type CertificateType,
  type ProjectType,
  type PublicProperty,
  type RoadAccess,
} from "@/schemas/property.schema";
import {
  propertyPublicService,
  type PublicPropertyFilter,
} from "@/services/property.service";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";

const PRICE_CHIPS = [
  { id: "lt500", label: "< 500 jt", min: undefined, max: 500_000_000 },
  { id: "500-800", label: "500–800 jt", min: 500_000_000, max: 800_000_000 },
  {
    id: "800-1500",
    label: "800 jt–1,5 M",
    min: 800_000_000,
    max: 1_500_000_000,
  },
  { id: "gt1500", label: "> 1,5 M", min: 1_500_000_000, max: undefined },
] as const;

export function CatalogClient({
  initialProperties,
  initialQuery = "",
  initialDistrict = "ALL",
  initialMinPrice,
  initialMaxPrice,
  initialCertificate,
}: {
  initialProperties: PublicProperty[];
  initialQuery?: string;
  initialDistrict?: string;
  initialMinPrice?: number;
  initialMaxPrice?: number;
  initialCertificate?: CertificateType;
}) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [district, setDistrict] = useState(initialDistrict);
  const [minPrice, setMinPrice] = useState<number | undefined>(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(initialMaxPrice);
  const [certificate, setCertificate] = useState<CertificateType | undefined>(
    initialCertificate
  );
  const [roadAccess, setRoadAccess] = useState<RoadAccess | undefined>();
  const [projectType, setProjectType] = useState<ProjectType | undefined>();
  const [minLandArea, setMinLandArea] = useState<number | undefined>();
  const [minBuildingArea, setMinBuildingArea] = useState<number | undefined>();
  const [minBedrooms, setMinBedrooms] = useState<number | undefined>();
  const [minBathrooms, setMinBathrooms] = useState<number | undefined>();
  const [minElectricity, setMinElectricity] = useState<number | undefined>();
  const [floodFreeOnly, setFloodFreeOnly] = useState(false);
  const [includeSold, setIncludeSold] = useState(false);
  const [sortBy, setSortBy] =
    useState<NonNullable<PublicPropertyFilter["sortBy"]>>("newest");

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [desktopSplitMap, setDesktopSplitMap] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);

  const [comparedItems, setComparedItems] = useState<PublicProperty[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const filter: PublicPropertyFilter = useMemo(
    () => ({
      query: searchQuery,
      district,
      minPrice,
      maxPrice,
      certificate,
      roadAccess,
      projectType,
      minLandArea,
      minBuildingArea,
      minBedrooms,
      minBathrooms,
      minElectricity,
      floodFreeOnly,
      includeSold,
      sortBy,
    }),
    [
      searchQuery,
      district,
      minPrice,
      maxPrice,
      certificate,
      roadAccess,
      projectType,
      minLandArea,
      minBuildingArea,
      minBedrooms,
      minBathrooms,
      minElectricity,
      floodFreeOnly,
      includeSold,
      sortBy,
    ]
  );

  const { data: properties = initialProperties, isFetching } = useQuery({
    queryKey: ["public-properties", filter],
    queryFn: () => propertyPublicService.list(filter),
    placeholderData: (prev) => prev,
  });

  function toggleCompare(property: PublicProperty) {
    setComparedItems((prev) => {
      const exists = prev.some((p) => p.id === property.id);
      if (exists) {
        return prev.filter((p) => p.id !== property.id);
      }
      if (prev.length >= 3) {
        toast.info("Maksimal 3 rumah dapat dibandingkan sekaligus.");
        return prev;
      }
      return [...prev, property];
    });
  }

  function resetAllFilters() {
    setSearchQuery("");
    setDistrict("ALL");
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setCertificate(undefined);
    setRoadAccess(undefined);
    setProjectType(undefined);
    setMinLandArea(undefined);
    setMinBuildingArea(undefined);
    setMinBedrooms(undefined);
    setMinBathrooms(undefined);
    setMinElectricity(undefined);
    setFloodFreeOnly(false);
    setIncludeSold(false);
    setSortBy("newest");
  }

  const fallbackAlternatives = useMemo(() => {
    if (properties.length > 0) return [];
    return initialProperties
      .filter((p) => p.publicStatus === "AVAILABLE")
      .slice(0, 3);
  }, [properties.length, initialProperties]);

  const requestPrefillUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (district !== "ALL") params.set("district", district);
    if (maxPrice) params.set("maxBudget", String(maxPrice));
    const qs = params.toString();
    return qs ? `/request?${qs}` : "/request";
  }, [district, maxPrice]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#1F2421] sm:text-4xl">
            Katalog Rumah
          </h1>
          <p className="mt-1.5 text-[15px] text-[#5C635E]">
            Menampilkan{" "}
            <span className="tabular-nums-strict font-semibold text-[#1F2421]">
              {properties.length}
            </span>{" "}
            unit sesuai filter. Titik peta hanya menampilkan radius area umum.
          </p>
        </div>

        {/* Desktop toggle List / Split Map */}
        <div className="hidden items-center gap-1 rounded-xl border border-[#E6E2D8] bg-white p-1 lg:flex">
          <button
            type="button"
            onClick={() => setDesktopSplitMap(false)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition-colors",
              !desktopSplitMap
                ? "bg-[#2F5D50] text-white"
                : "text-[#5C635E] hover:text-[#1F2421]"
            )}
          >
            <LayoutGrid className="size-4" />
            <span>Daftar</span>
          </button>
          <button
            type="button"
            onClick={() => setDesktopSplitMap(true)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition-colors",
              desktopSplitMap
                ? "bg-[#2F5D50] text-white"
                : "text-[#5C635E] hover:text-[#1F2421]"
            )}
          >
            <MapIcon className="size-4" />
            <span>Split Peta</span>
          </button>
        </div>
      </div>

      {/* Search + Sort + Filter Lanjutan */}
      <div className="mt-6 rounded-2xl border border-[#E6E2D8] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#5C635E]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama area, judul, atau kode unit (misal: Bintaro, RT-001)..."
              className="h-11 border-[#E6E2D8] bg-[#F7F5F0] pl-10 text-[15px] focus-visible:bg-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Urutkan rumah"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as NonNullable<PublicPropertyFilter["sortBy"]>
                )
              }
              className="h-11 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm font-medium text-[#1F2421] outline-none focus:border-[#2F5D50]"
            >
              <option value="newest">Terbaru</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
              <option value="land_desc">Luas Tanah Terbesar</option>
            </select>

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors",
                showAdvanced
                  ? "border-[#2F5D50] bg-[#2F5D50]/10 text-[#2F5D50]"
                  : "border-[#E6E2D8] bg-white text-[#1F2421] hover:bg-[#EFECE6]"
              )}
            >
              <SlidersHorizontal className="size-4" />
              <span>Filter Lanjutan</span>
            </button>
          </div>
        </div>

        {/* Quick Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {PRICE_CHIPS.map((chip) => {
            const active = minPrice === chip.min && maxPrice === chip.max;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  if (active) {
                    setMinPrice(undefined);
                    setMaxPrice(undefined);
                  } else {
                    setMinPrice(chip.min);
                    setMaxPrice(chip.max);
                  }
                }}
                className={cn(
                  "tabular-nums-strict inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors",
                  active
                    ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                    : "border-[#E6E2D8] bg-[#F7F5F0] text-[#1F2421] hover:border-[#2F5D50]/50"
                )}
              >
                {chip.label}
              </button>
            );
          })}

          {(["2_MOBIL", "1_MOBIL"] as const).map((acc) => {
            const active = roadAccess === acc;
            return (
              <button
                key={acc}
                type="button"
                onClick={() => setRoadAccess(active ? undefined : acc)}
                className={cn(
                  "inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors",
                  active
                    ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                    : "border-[#E6E2D8] bg-[#F7F5F0] text-[#1F2421] hover:border-[#2F5D50]/50"
                )}
              >
                {acc === "2_MOBIL" ? "2 Mobil" : "1 Mobil"}
              </button>
            );
          })}

          {(["SHM", "HGB"] as const).map((cert) => {
            const active = certificate === cert;
            return (
              <button
                key={cert}
                type="button"
                onClick={() => setCertificate(active ? undefined : cert)}
                className={cn(
                  "inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors",
                  active
                    ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                    : "border-[#E6E2D8] bg-[#F7F5F0] text-[#1F2421] hover:border-[#2F5D50]/50"
                )}
              >
                {cert}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setIncludeSold((v) => !v)}
            className={cn(
              "inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors",
              includeSold
                ? "border-[#6B726D] bg-[#ECEEEB] text-[#1F2421]"
                : "border-[#E6E2D8] bg-white text-[#5C635E] hover:bg-[#EFECE6]"
            )}
          >
            {includeSold ? "Menampilkan Terjual" : "Tampilkan Terjual"}
          </button>

          <button
            type="button"
            onClick={resetAllFilters}
            className="ml-auto inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-medium text-[#5C635E] transition-colors hover:text-[#2F5D50]"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Collapsible Advanced Filters */}
        {showAdvanced && (
          <div className="mt-5 grid gap-4 border-t border-[#E6E2D8] pt-5 sm:grid-cols-2 md:grid-cols-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#5C635E]">
                Kecamatan / Area
              </Label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm text-[#1F2421]"
              >
                <option value="ALL">Semua Area</option>
                {siteConfig.serviceAreas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#5C635E]">
                Jenis Projek
              </Label>
              <select
                value={projectType ?? ""}
                onChange={(e) =>
                  setProjectType(
                    (e.target.value || undefined) as ProjectType | undefined
                  )
                }
                className="h-10 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm text-[#1F2421]"
              >
                <option value="">Semua</option>
                <option value="BARU">Rumah Baru</option>
                <option value="SECOND">Second / Siap Huni</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#5C635E]">
                Min. Luas Tanah (m²)
              </Label>
              <Input
                type="number"
                placeholder="Contoh: 80"
                value={minLandArea ?? ""}
                onChange={(e) =>
                  setMinLandArea(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="tabular-nums-strict h-10 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#5C635E]">
                Min. Luas Bangunan (m²)
              </Label>
              <Input
                type="number"
                placeholder="Contoh: 60"
                value={minBuildingArea ?? ""}
                onChange={(e) =>
                  setMinBuildingArea(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="tabular-nums-strict h-10 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#5C635E]">
                Min. Kamar Tidur
              </Label>
              <select
                value={minBedrooms ?? ""}
                onChange={(e) =>
                  setMinBedrooms(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="h-10 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm text-[#1F2421]"
              >
                <option value="">Bebas</option>
                <option value={2}>≥ 2 KT</option>
                <option value={3}>≥ 3 KT</option>
                <option value={4}>≥ 4 KT</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#5C635E]">
                Min. Kamar Mandi
              </Label>
              <select
                value={minBathrooms ?? ""}
                onChange={(e) =>
                  setMinBathrooms(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="h-10 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm text-[#1F2421]"
              >
                <option value="">Bebas</option>
                <option value={1}>≥ 1 KM</option>
                <option value={2}>≥ 2 KM</option>
                <option value={3}>≥ 3 KM</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#5C635E]">
                Min. Daya Listrik
              </Label>
              <select
                value={minElectricity ?? ""}
                onChange={(e) =>
                  setMinElectricity(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="h-10 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm text-[#1F2421]"
              >
                <option value="">Bebas</option>
                <option value={1300}>≥ 1.300 VA</option>
                <option value={2200}>≥ 2.200 VA</option>
                <option value={3500}>≥ 3.500 VA</option>
              </select>
            </div>

            <div className="flex items-end pb-1">
              <label className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm text-[#1F2421]">
                <Checkbox
                  checked={floodFreeOnly}
                  onCheckedChange={(checked) =>
                    setFloodFreeOnly(Boolean(checked))
                  }
                />
                <span>Bebas banjir</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Main Content: List / Split Map */}
      <div className="mt-7">
        {isFetching && properties.length === 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton
                key={idx}
                className="h-[340px] w-full rounded-xl border border-[#E6E2D8] bg-[#EFECE6]"
              />
            ))}
          </div>
        ) : properties.length === 0 ? (
          /* Smart Empty State */
          <div className="space-y-8">
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-8 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421]">
                Belum ada rumah yang cocok dengan filter ini
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[15px] text-[#5C635E]">
                Titipkan kriteria Anda sekarang agar kami langsung memberi kabar
                saat ada unit baru yang sesuai.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href={requestPrefillUrl}
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-[#2F5D50] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#244A40]"
                >
                  Titip Kriteria Ini
                </Link>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E6E2D8] bg-white px-5 text-[15px] font-medium text-[#1F2421] transition-colors hover:bg-[#EFECE6]"
                >
                  Reset Filter
                </button>
              </div>
            </div>

            {fallbackAlternatives.length > 0 && (
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#1F2421]">
                  Alternatif terdekat yang tersedia saat ini
                </h3>
                <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {fallbackAlternatives.map((item) => (
                    <ListingCard key={item.id} property={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-6",
              desktopSplitMap ? "lg:grid-cols-12" : "grid-cols-1"
            )}
          >
            {/* List column */}
            <div
              className={cn(
                desktopSplitMap ? "lg:col-span-7" : "",
                mobileView === "map" ? "hidden lg:block" : "block"
              )}
            >
              <div
                className={cn(
                  "grid gap-6",
                  desktopSplitMap
                    ? "sm:grid-cols-2"
                    : "sm:grid-cols-2 lg:grid-cols-3"
                )}
              >
                {properties.map((property) => (
                  <div
                    key={property.id}
                    onMouseEnter={() => setSelectedMapId(property.id)}
                  >
                    <ListingCard
                      property={property}
                      showCompare
                      isCompared={comparedItems.some(
                        (p) => p.id === property.id
                      )}
                      onToggleCompare={toggleCompare}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Map column (Desktop Split or Mobile Map) */}
            <div
              className={cn(
                desktopSplitMap
                  ? "lg:col-span-5 lg:block"
                  : "hidden",
                mobileView === "map" ? "block lg:hidden" : ""
              )}
            >
              <div className="lg:sticky lg:top-24">
                <RadiusMap
                  properties={properties}
                  selectedPropertyId={selectedMapId}
                  onSelectProperty={(p) => setSelectedMapId(p.id)}
                  heightClassName="h-[440px] lg:h-[calc(100vh-140px)] lg:max-h-[680px]"
                />
                <p className="mt-2.5 text-xs leading-relaxed text-[#5C635E]">
                  Lingkaran menunjukkan radius area umum (±500m). Titik lokasi
                  tepat (shareloc Google Maps) dikirim melalui WhatsApp setelah
                  jadwal survei dikonfirmasi.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Compare bar floating (ketika ada unit dipilih) */}
      {comparedItems.length > 0 && (
        <div className="fixed bottom-20 left-1/2 z-30 -translate-x-1/2 lg:bottom-6">
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#1F2421] px-5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.02]"
          >
            <Scale className="size-4 text-[#C47A4B]" />
            <span>Bandingkan ({comparedItems.length}/3)</span>
          </button>
        </div>
      )}

      {/* Mobile Floating Toggle: Daftar / Peta */}
      <div className="fixed bottom-5 left-1/2 z-30 -translate-x-1/2 lg:hidden">
        <button
          type="button"
          onClick={() =>
            setMobileView((v) => (v === "list" ? "map" : "list"))
          }
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2F5D50] px-5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#244A40]"
        >
          {mobileView === "list" ? (
            <>
              <MapIcon className="size-4" />
              <span>Lihat Peta</span>
            </>
          ) : (
            <>
              <LayoutGrid className="size-4" />
              <span>Lihat Daftar</span>
            </>
          )}
        </button>
      </div>

      <CompareDrawer
        items={comparedItems}
        open={compareOpen}
        onOpenChange={setCompareOpen}
        onRemove={(id) =>
          setComparedItems((prev) => prev.filter((p) => p.id !== id))
        }
        onClear={() => setComparedItems([])}
      />
    </div>
  );
}
