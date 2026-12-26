"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Globe,
  Lock,
  Sparkles,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { siteConfig } from "@/config/site";
import { formatRupiahShort, generateSlug } from "@/lib/format";
import { findBuyersInterestedInPriceDrop } from "@/lib/matching";
import { parseRawListingText } from "@/lib/mock-parser";
import {
  type AdminPropertyRecord,
  type BuildingPermit,
  type CertificateType,
  type FurnishType,
  type PriceType,
  type ProjectType,
  type RoadAccess,
  toPublicProperty,
  type WaterSource,
} from "@/schemas/property.schema";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const DEFAULT_HOUSE_PHOTO =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80";

export function PropertyForm({
  initialRecord,
}: {
  initialRecord?: AdminPropertyRecord;
}) {
  const router = useRouter();
  const { addProperty, updateProperty, buyers } = useAdminStore();
  const isEdit = Boolean(initialRecord);

  // Opsi 1 — Tempel Teks (Format Otomatis)
  const [rawText, setRawText] = useState("");
  const [validationError, setValidationError] = useState<string[]>([]);

  // Opsi 2 — Form Manual Terstruktur
  const [title, setTitle] = useState(initialRecord?.title ?? "");
  const [description, setDescription] = useState(
    initialRecord?.description ?? ""
  );
  const [imageUrl, setImageUrl] = useState(
    initialRecord?.images[0] ?? DEFAULT_HOUSE_PHOTO
  );
  const [watermarkEnabled, setWatermarkEnabled] = useState(
    initialRecord?.watermarkEnabled ?? true
  );

  // 2. Spesifikasi
  const [landArea, setLandArea] = useState(initialRecord?.landArea ?? 90);
  const [buildingArea, setBuildingArea] = useState(
    initialRecord?.buildingArea ?? 80
  );
  const [dimensions, setDimensions] = useState(initialRecord?.dimensions ?? "");
  const [bedrooms, setBedrooms] = useState(initialRecord?.bedrooms ?? 3);
  const [bathrooms, setBathrooms] = useState(initialRecord?.bathrooms ?? 2);
  const [floors, setFloors] = useState(initialRecord?.floors ?? 1);
  const [carport, setCarport] = useState(initialRecord?.carport ?? 1);
  const [furnish, setFurnish] = useState<FurnishType>(
    initialRecord?.furnish ?? "UNFURNISHED"
  );
  const [projectType, setProjectType] = useState<ProjectType>(
    initialRecord?.projectType ?? "SECOND"
  );
  const [electricity, setElectricity] = useState(
    initialRecord?.electricity ?? 2200
  );
  const [waterSource, setWaterSource] = useState<WaterSource>(
    initialRecord?.waterSource ?? "PDAM"
  );
  const [roadAccess, setRoadAccess] = useState<RoadAccess>(
    initialRecord?.roadAccess ?? "2_MOBIL"
  );
  const [floodFree, setFloodFree] = useState(initialRecord?.floodFree ?? true);
  const [facing, setFacing] = useState(initialRecord?.facing ?? "Selatan");

  // 3. Legalitas & Harga
  const [certificate, setCertificate] = useState<CertificateType>(
    initialRecord?.certificate ?? "SHM"
  );
  const [buildingPermit, setBuildingPermit] = useState<BuildingPermit>(
    initialRecord?.buildingPermit ?? "PBG"
  );
  const [price, setPrice] = useState(initialRecord?.price ?? 900_000_000);
  const [priceType, setPriceType] = useState<PriceType>(
    initialRecord?.priceType ?? "NEGO"
  );

  // 4. Area Publik vs Lokasi Asli Privat
  const [district, setDistrict] = useState(
    initialRecord?.district ?? siteConfig.serviceAreas[0]
  );
  const [city, setCity] = useState(initialRecord?.city ?? "Tangerang Selatan");
  const [areaLabel, setAreaLabel] = useState(
    initialRecord?.areaLabel ?? "Sekitar Bintaro (radius ±500m)"
  );
  const [exactMapsUrl, setExactMapsUrl] = useState(
    initialRecord?.exactMapsUrl ?? ""
  );

  // 5. Data Pemilik & Komisi (Privat)
  const [ownerName, setOwnerName] = useState(initialRecord?.ownerName ?? "");
  const [ownerPhone, setOwnerPhone] = useState(initialRecord?.ownerPhone ?? "");
  const [netPrice, setNetPrice] = useState<number | undefined>(
    initialRecord?.netPrice
  );
  const [commissionAgreement, setCommissionAgreement] = useState(
    initialRecord?.commissionAgreement ?? "2,5% dari harga deal"
  );
  const [internalNotes, setInternalNotes] = useState(
    initialRecord?.internalNotes ?? ""
  );

  // Cek warm leads bila harga diturunkan saat edit
  const priceDropBuyers = useMemo(() => {
    if (!initialRecord || price >= initialRecord.price) return [];
    const pub = toPublicProperty({
      ...initialRecord,
      price,
      district,
    });
    if (!pub) return [];
    return findBuyersInterestedInPriceDrop(pub, buyers);
  }, [initialRecord, price, district, buyers]);

  function handleAutoFormat() {
    if (!rawText.trim()) {
      toast.error("Tempel dulu teks deskripsi rumah sebelum merapikan.");
      return;
    }
    const { parsed, missingFields } = parseRawListingText(rawText);
    if (parsed.title) setTitle(parsed.title);
    if (parsed.price) setPrice(parsed.price);
    if (parsed.priceType) setPriceType(parsed.priceType);
    if (parsed.district) {
      setDistrict(parsed.district);
      setAreaLabel(`Sekitar ${parsed.district} (radius ±500m)`);
    }
    if (parsed.landArea) setLandArea(parsed.landArea);
    if (parsed.buildingArea) setBuildingArea(parsed.buildingArea);
    if (parsed.bedrooms) setBedrooms(parsed.bedrooms);
    if (parsed.bathrooms) setBathrooms(parsed.bathrooms);
    if (parsed.electricity) setElectricity(parsed.electricity);
    if (parsed.certificate) setCertificate(parsed.certificate);
    if (parsed.buildingPermit) setBuildingPermit(parsed.buildingPermit);
    if (parsed.projectType) setProjectType(parsed.projectType);
    if (parsed.roadAccess) setRoadAccess(parsed.roadAccess);
    if (parsed.ownerName) setOwnerName(parsed.ownerName);
    if (parsed.ownerPhone) setOwnerPhone(parsed.ownerPhone);
    if (parsed.exactMapsUrl) setExactMapsUrl(parsed.exactMapsUrl);
    if (!description) setDescription(rawText.trim());

    if (missingFields.length > 0) {
      toast.info(
        `Form berhasil diisi otomatis. Mohon lengkapi: ${missingFields.join(", ")}.`
      );
    } else {
      toast.success("Semua informasi utama berhasil dirapikan ke form!");
    }
  }

  function handleSave(targetStatus: "DRAFT" | "AVAILABLE") {
    const errors: string[] = [];
    if (title.trim().length < 5) errors.push("Judul rumah minimal 5 karakter");
    if (!price || price <= 0) errors.push("Harga tayang wajib diisi");
    if (!landArea || !buildingArea) errors.push("LT dan LB wajib diisi");
    if (ownerName.trim().length < 2)
      errors.push("Nama pemilik (privat) wajib diisi");
    if (ownerPhone.trim().length < 8)
      errors.push("Nomor pemilik (privat) wajib diisi");
    if (!exactMapsUrl.trim().startsWith("http")) {
      errors.push("Link shareloc Google Maps asli wajib berupa URL valid");
    }

    if (errors.length > 0) {
      setValidationError(errors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast.error("Ada beberapa isian wajib yang belum lengkap.");
      return;
    }

    setValidationError([]);
    const now = new Date().toISOString();

    if (isEdit && initialRecord) {
      updateProperty(initialRecord.id, {
        title: title.trim(),
        description: description.trim() || title.trim(),
        price,
        priceType,
        district,
        city,
        areaLabel,
        landArea,
        buildingArea,
        dimensions: dimensions.trim() || undefined,
        bedrooms,
        bathrooms,
        floors,
        carport,
        furnish,
        projectType,
        electricity,
        waterSource,
        roadAccess,
        floodFree,
        facing,
        certificate,
        buildingPermit,
        images: [imageUrl.trim() || DEFAULT_HOUSE_PHOTO],
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        exactMapsUrl: exactMapsUrl.trim(),
        netPrice,
        commissionAgreement: commissionAgreement.trim(),
        internalNotes: internalNotes.trim() || undefined,
        watermarkEnabled,
        status: targetStatus,
      });
      toast.success(
        targetStatus === "AVAILABLE"
          ? "Perubahan disimpan & unit tayang di website."
          : "Perubahan disimpan sebagai Draf."
      );
    } else {
      const codeNum = Math.floor(100 + Math.random() * 899);
      addProperty({
        id: `prop-${Date.now()}`,
        code: `RT-${codeNum}`,
        slug: `${generateSlug(title)}-${codeNum}`,
        title: title.trim(),
        description:
          description.trim() ||
          `Rumah siap huni di ${district}, ${city}. Hubungi kami untuk jadwal survei.`,
        price,
        priceType,
        district,
        city,
        areaLabel,
        areaCenterLat: -6.2832,
        areaCenterLng: 106.7115,
        areaRadiusMeters: 500,
        landArea,
        buildingArea,
        dimensions: dimensions.trim() || undefined,
        bedrooms,
        bathrooms,
        floors,
        carport,
        furnish,
        projectType,
        electricity,
        waterSource,
        roadAccess,
        floodFree,
        facing,
        certificate,
        buildingPermit,
        isCornerLot: false,
        images: [imageUrl.trim() || DEFAULT_HOUSE_PHOTO],
        features: [],
        priceHistory: [{ date: now, price, note: "Harga tayang awal" }],
        status: targetStatus,
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        exactMapsUrl: exactMapsUrl.trim(),
        netPrice,
        commissionAgreement: commissionAgreement.trim(),
        internalNotes: internalNotes.trim() || undefined,
        watermarkEnabled,
        lastVerifiedAt: now,
        createdAt: now,
        updatedAt: now,
      });
      toast.success(
        targetStatus === "AVAILABLE"
          ? "Rumah baru berhasil disimpan & tayang di website."
          : "Rumah baru disimpan sebagai Draf."
      );
    }

    router.push("/admin/listings");
  }

  return (
    <div className="space-y-6 pb-28">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/listings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C635E] hover:text-[#2F5D50]"
          >
            <ArrowLeft className="size-4" />
            <span>Kembali ke Daftar Rumah</span>
          </Link>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl">
            {isEdit
              ? `Ubah Rumah (${initialRecord?.code})`
              : "Tambah Rumah Baru"}
          </h1>
        </div>
      </div>

      {/* Ringkasan Validasi */}
      {validationError.length > 0 && (
        <div className="rounded-xl border border-[#B84A39]/30 bg-[#FCEEEB] p-4 text-sm text-[#B84A39]">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="size-4" />
            <span>Mohon lengkapi isian berikut:</span>
          </div>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-xs">
            {validationError.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Notice Warm Lead bila harga diturunkan */}
      {priceDropBuyers.length > 0 && (
        <div className="rounded-xl border border-[#D99B26]/40 bg-[#FBF3E0] p-4 text-sm text-[#6B4B0E]">
          <p className="font-semibold">
            Ada {priceDropBuyers.length} pembeli yang cocok dengan harga baru
            di area {district}
          </p>
          <p className="mt-1 text-xs">
            {priceDropBuyers.map((b) => b.name).join(", ")} —{" "}
            <Link
              href="/admin/buyers"
              className="font-semibold underline underline-offset-2"
            >
              lihat daftar mereka di Permintaan Pembeli
            </Link>
            .
          </p>
        </div>
      )}

      {/* Opsi 1: Tempel Teks (Format Otomatis) */}
      <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#C47A4B]/15 text-[#C47A4B]">
            <Sparkles className="size-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#1F2421]">
              Opsi 1 — Tempel Teks (Format Otomatis)
            </h2>
            <p className="text-xs text-[#5C635E]">
              Salin pesan chat atau brosur rumah di sini, lalu klik tombol untuk
              mengisi form di bawah secara otomatis.
            </p>
          </div>
        </div>
        <Textarea
          rows={4}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Contoh: Dijual rumah siap huni Bintaro 850jt nego, LT 90 LB 110 SHM IMB, KT 3 KM 2 listrik 2200, masuk 2 mobil. Owner: Pak Joko 081299001122 https://maps.app.goo.gl/..."
          className="mt-3 border-[#E6E2D8] bg-[#F7F5F0] text-[15px] focus-visible:bg-white"
        />
        <button
          type="button"
          onClick={handleAutoFormat}
          className="mt-3 inline-flex h-11 items-center gap-2 rounded-lg bg-[#C47A4B] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#AE693E]"
        >
          <Sparkles className="size-4" />
          <span>Rapikan ke Form</span>
        </button>
      </section>

      {/* Opsi 2: Form Manual Terstruktur */}
      <div className="space-y-6">
        {/* Bagian 1 */}
        <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6">
          <h2 className="font-serif text-lg font-semibold text-[#1F2421]">
            1. Informasi Utama & Foto
          </h2>
          <div className="mt-4 grid gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Judul Rumah *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Rumah Minimalis 2 Lantai Dekat Stasiun Bintaro"
                className="h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Deskripsi Ringkas</Label>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan kondisi rumah, lingkungan, dan kelebihan utama secara jujur."
                className="border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">
                  URL Foto Utama (Simulasi)
                </Label>
                <div className="flex items-center gap-2">
                  <Upload className="size-4 shrink-0 text-[#5C635E]" />
                  <Input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="h-11 border-[#E6E2D8] bg-[#F7F5F0] text-sm"
                  />
                </div>
              </div>
              <div className="flex items-end pb-1">
                <label className="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3.5 text-sm">
                  <Checkbox
                    checked={watermarkEnabled}
                    onCheckedChange={(c) => setWatermarkEnabled(Boolean(c))}
                  />
                  <span>Tampilkan watermark nama brand</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Bagian 2 */}
        <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6">
          <h2 className="font-serif text-lg font-semibold text-[#1F2421]">
            2. Spesifikasi Rumah
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Luas Tanah (m²)</Label>
              <Input
                type="number"
                value={landArea}
                onChange={(e) => setLandArea(Number(e.target.value))}
                className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Luas Bangunan (m²)</Label>
              <Input
                type="number"
                value={buildingArea}
                onChange={(e) => setBuildingArea(Number(e.target.value))}
                className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Dimensi</Label>
              <Input
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder="6 × 15 m"
                className="h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Daya Listrik (VA)</Label>
              <Input
                type="number"
                value={electricity}
                onChange={(e) => setElectricity(Number(e.target.value))}
                className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Kamar Tidur</Label>
              <Input
                type="number"
                value={bedrooms}
                onChange={(e) => setBedrooms(Number(e.target.value))}
                className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Kamar Mandi</Label>
              <Input
                type="number"
                value={bathrooms}
                onChange={(e) => setBathrooms(Number(e.target.value))}
                className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Jumlah Lantai</Label>
              <Input
                type="number"
                value={floors}
                onChange={(e) => setFloors(Number(e.target.value))}
                className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Carport (Mobil)</Label>
              <Input
                type="number"
                value={carport}
                onChange={(e) => setCarport(Number(e.target.value))}
                className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Jenis Projek</Label>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as ProjectType)}
                className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm"
              >
                <option value="BARU">Rumah Baru</option>
                <option value="SECOND">Second / Siap Huni</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Furnish</Label>
              <select
                value={furnish}
                onChange={(e) => setFurnish(e.target.value as FurnishType)}
                className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm"
              >
                <option value="UNFURNISHED">Kosongan</option>
                <option value="SEMI_FURNISHED">Semi Furnish</option>
                <option value="FULL_FURNISHED">Full Furnish</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Sumber Air</Label>
              <select
                value={waterSource}
                onChange={(e) => setWaterSource(e.target.value as WaterSource)}
                className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm"
              >
                <option value="PDAM">PDAM</option>
                <option value="SUMUR_BOR">Sumur Bor</option>
                <option value="JET_PUMP">Jet Pump</option>
                <option value="PDAM_DAN_SUMUR">PDAM & Sumur</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Akses Jalan</Label>
              <select
                value={roadAccess}
                onChange={(e) => setRoadAccess(e.target.value as RoadAccess)}
                className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm"
              >
                <option value="2_MOBIL">Masuk 2 Mobil</option>
                <option value="1_MOBIL">Masuk 1 Mobil</option>
                <option value="JALAN_UTAMA">Jalan Utama</option>
                <option value="MOTOR">Akses Motor</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Arah Hadap</Label>
              <Input
                value={facing}
                onChange={(e) => setFacing(e.target.value)}
                className="h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex h-11 w-full cursor-pointer items-center gap-2 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm">
                <Checkbox
                  checked={floodFree}
                  onCheckedChange={(c) => setFloodFree(Boolean(c))}
                />
                <span>Bebas banjir</span>
              </label>
            </div>
          </div>
        </section>

        {/* Bagian 3 */}
        <section className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6">
          <h2 className="font-serif text-lg font-semibold text-[#1F2421]">
            3. Legalitas & Harga Tayang
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Sertifikat</Label>
              <select
                value={certificate}
                onChange={(e) =>
                  setCertificate(e.target.value as CertificateType)
                }
                className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm"
              >
                <option value="SHM">SHM</option>
                <option value="HGB">HGB</option>
                <option value="AJB">AJB</option>
                <option value="PPJB">PPJB</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Izin Bangunan</Label>
              <select
                value={buildingPermit}
                onChange={(e) =>
                  setBuildingPermit(e.target.value as BuildingPermit)
                }
                className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm"
              >
                <option value="PBG">PBG</option>
                <option value="IMB">IMB</option>
                <option value="PROSES">Proses</option>
                <option value="TIDAK_ADA">Belum Ada</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Harga Tayang (Rp) *</Label>
              <Input
                type="number"
                step={10000000}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
              />
              <p className="tabular-nums-strict text-xs text-[#5C635E]">
                {formatRupiahShort(price || 0)}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Tipe Harga</Label>
              <select
                value={priceType}
                onChange={(e) => setPriceType(e.target.value as PriceType)}
                className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm"
              >
                <option value="NEGO">Bisa Nego</option>
                <option value="NETT">Nett</option>
              </select>
            </div>
          </div>
        </section>

        {/* Bagian 4 — Area Publik vs Lokasi Asli Privat */}
        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#2F5D50]/30 bg-[#2F5D50]/5 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#2F5D50]">
              <Globe className="size-4" />
              <span>4A. Area Umum (Tampil di Website Publik)</span>
            </div>
            <div className="mt-4 space-y-3.5">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Kecamatan / Area</Label>
                <select
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    setAreaLabel(`Sekitar ${e.target.value} (radius ±500m)`);
                  }}
                  className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-white px-3 text-sm"
                >
                  {siteConfig.serviceAreas.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Kota</Label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-11 border-[#E6E2D8] bg-white"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Label Area di Peta Radius
                </Label>
                <Input
                  value={areaLabel}
                  onChange={(e) => setAreaLabel(e.target.value)}
                  className="h-11 border-[#E6E2D8] bg-white"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D99B26]/40 bg-[#FBF3E0]/70 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#9A6B12]">
              <Lock className="size-4" />
              <span>4B. Lokasi Asli (Hanya Admin — Tidak Tampil Publik)</span>
            </div>
            <div className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Link Shareloc Google Maps Asli *
                </Label>
                <Input
                  value={exactMapsUrl}
                  onChange={(e) => setExactMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/?q=..."
                  className="h-11 border-[#D99B26]/40 bg-white"
                />
              </div>
              <p className="text-xs leading-relaxed text-[#6B4B0E]">
                Tautan ini hanya tersimpan di ruang kerja admin dan baru dikirim
                ke pembeli via WhatsApp setelah jadwal survei dikonfirmasi.
              </p>
            </div>
          </div>
        </section>

        {/* Bagian 5 — Data Pemilik & Kesepakatan Komisi (Privat) */}
        <section className="rounded-2xl border border-[#D99B26]/40 bg-[#FBF3E0]/55 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#9A6B12]">
            <Lock className="size-4" />
            <span>5. Data Pemilik & Kesepakatan Komisi (Privat Admin)</span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Nama Pemilik *</Label>
              <Input
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Contoh: Bapak Darmawan"
                className="h-11 border-[#D99B26]/35 bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Nomor Telepon Pemilik *
              </Label>
              <Input
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                placeholder="Contoh: 081211223344"
                className="tabular-nums-strict h-11 border-[#D99B26]/35 bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Harga Nett Pemilik (Rp, opsional)
              </Label>
              <Input
                type="number"
                step={10000000}
                value={netPrice ?? ""}
                onChange={(e) =>
                  setNetPrice(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="tabular-nums-strict h-11 border-[#D99B26]/35 bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Kesepakatan Fee Komisi
              </Label>
              <Input
                value={commissionAgreement}
                onChange={(e) => setCommissionAgreement(e.target.value)}
                className="h-11 border-[#D99B26]/35 bg-white"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-sm font-medium">Catatan Internal</Label>
              <Textarea
                rows={2}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Contoh: kunci di satpam, pemilik minta konfirmasi H-1."
                className="border-[#D99B26]/35 bg-white"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Sticky Bottom Save Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6E2D8] bg-white/95 px-4 py-3 backdrop-blur-sm lg:left-64">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-end gap-3">
          <Link
            href="/admin/listings"
            className="inline-flex h-11 items-center rounded-lg border border-[#E6E2D8] bg-white px-4 text-sm font-medium text-[#5C635E] hover:bg-[#EFECE6]"
          >
            Batal
          </Link>
          <button
            type="button"
            onClick={() => handleSave("DRAFT")}
            className="inline-flex h-11 items-center rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-4 text-sm font-semibold text-[#1F2421] hover:bg-[#EFECE6]"
          >
            Simpan sebagai Draf
          </button>
          <button
            type="button"
            onClick={() => handleSave("AVAILABLE")}
            className="inline-flex h-11 items-center rounded-lg bg-[#2F5D50] px-5 text-sm font-semibold text-white hover:bg-[#244A40]"
          >
            Simpan & Tayangkan
          </button>
        </div>
      </div>
    </div>
  );
}
