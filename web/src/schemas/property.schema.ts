import { z } from "zod";

export const PropertyStatusSchema = z.enum([
  "DRAFT",
  "AVAILABLE",
  "SURVEY_BOOKED",
  "NEGOTIATION",
  "DP_BOOKING",
  "KPR_PROCESS",
  "CASH_PROCESS",
  "SOLD",
  "ARCHIVED",
]);

export type PropertyStatus = z.infer<typeof PropertyStatusSchema>;

export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  DRAFT: "Draf (Belum Tayang)",
  AVAILABLE: "Tersedia",
  SURVEY_BOOKED: "Ada Jadwal Survei",
  NEGOTIATION: "Sedang Nego",
  DP_BOOKING: "Sudah DP / Booking",
  KPR_PROCESS: "Proses KPR",
  CASH_PROCESS: "Proses Cash",
  SOLD: "Terjual",
  ARCHIVED: "Diarsipkan",
};

export const PublicPropertyStatusSchema = z.enum([
  "AVAILABLE",
  "NEGOTIATION",
  "SOLD",
]);

export type PublicPropertyStatus = z.infer<typeof PublicPropertyStatusSchema>;

export const PUBLIC_STATUS_LABELS: Record<PublicPropertyStatus, string> = {
  AVAILABLE: "Tersedia",
  NEGOTIATION: "Sedang Nego",
  SOLD: "Terjual",
};

export const PriceTypeSchema = z.enum(["NEGO", "NETT"]);
export type PriceType = z.infer<typeof PriceTypeSchema>;

export const CertificateTypeSchema = z.enum(["SHM", "HGB", "AJB", "PPJB"]);
export type CertificateType = z.infer<typeof CertificateTypeSchema>;

export const BuildingPermitSchema = z.enum([
  "PBG",
  "IMB",
  "PROSES",
  "TIDAK_ADA",
]);
export type BuildingPermit = z.infer<typeof BuildingPermitSchema>;

export const ProjectTypeSchema = z.enum(["BARU", "SECOND"]);
export type ProjectType = z.infer<typeof ProjectTypeSchema>;

export const FurnishTypeSchema = z.enum([
  "UNFURNISHED",
  "SEMI_FURNISHED",
  "FULL_FURNISHED",
]);
export type FurnishType = z.infer<typeof FurnishTypeSchema>;

export const WaterSourceSchema = z.enum([
  "PDAM",
  "SUMUR_BOR",
  "JET_PUMP",
  "PDAM_DAN_SUMUR",
]);
export type WaterSource = z.infer<typeof WaterSourceSchema>;

export const RoadAccessSchema = z.enum([
  "MOTOR",
  "1_MOBIL",
  "2_MOBIL",
  "JALAN_UTAMA",
]);
export type RoadAccess = z.infer<typeof RoadAccessSchema>;

export const ROAD_ACCESS_LABELS: Record<RoadAccess, string> = {
  MOTOR: "Akses Motor",
  "1_MOBIL": "Masuk 1 Mobil",
  "2_MOBIL": "Masuk 2 Mobil",
  JALAN_UTAMA: "Jalan Utama",
};

export const FURNISH_LABELS: Record<FurnishType, string> = {
  UNFURNISHED: "Kosongan",
  SEMI_FURNISHED: "Semi Furnish",
  FULL_FURNISHED: "Full Furnish",
};

export const WATER_SOURCE_LABELS: Record<WaterSource, string> = {
  PDAM: "PDAM",
  SUMUR_BOR: "Sumur Bor",
  JET_PUMP: "Jet Pump",
  PDAM_DAN_SUMUR: "PDAM & Sumur",
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  BARU: "Rumah Baru",
  SECOND: "Second / Siap Huni",
};

export const PriceHistoryEntrySchema = z.object({
  date: z.string(),
  price: z.number().nonnegative(),
  note: z.string().optional(),
});

export type PriceHistoryEntry = z.infer<typeof PriceHistoryEntrySchema>;

/**
 * Skema data properti yang aman untuk ditampilkan ke publik.
 * Dilarang keras menyertakan kontak owner, shareloc asli, harga nett, atau komisi.
 */
export const PublicPropertySchema = z
  .object({
    id: z.string(),
    code: z.string(),
    slug: z.string(),
    title: z.string(),
    description: z.string(),
    price: z.number().positive(),
    priceType: PriceTypeSchema,
    district: z.string(),
    city: z.string(),
    areaLabel: z.string(),
    areaCenterLat: z.number(),
    areaCenterLng: z.number(),
    areaRadiusMeters: z.number().positive().default(500),
    landArea: z.number().positive(),
    buildingArea: z.number().positive(),
    dimensions: z.string().optional(),
    bedrooms: z.number().int().nonnegative(),
    bathrooms: z.number().int().nonnegative(),
    floors: z.number().int().positive().default(1),
    carport: z.number().int().nonnegative().default(1),
    furnish: FurnishTypeSchema,
    projectType: ProjectTypeSchema,
    electricity: z.number().int().positive(),
    waterSource: WaterSourceSchema,
    roadAccess: RoadAccessSchema,
    floodFree: z.boolean(),
    floodNote: z.string().optional(),
    facing: z.string(),
    certificate: CertificateTypeSchema,
    buildingPermit: BuildingPermitSchema,
    isCornerLot: z.boolean().default(false),
    images: z.array(z.string().url()).min(1),
    features: z.array(z.string()).default([]),
    priceHistory: z.array(PriceHistoryEntrySchema).default([]),
    publicStatus: PublicPropertyStatusSchema,
    lastVerifiedAt: z.string(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .strict();

export type PublicProperty = z.infer<typeof PublicPropertySchema>;

/**
 * Skema lengkap khusus dashboard admin (/admin/*).
 * Memuat seluruh field publik + data privat pemilik, shareloc asli, dan kesepakatan komisi.
 */
export const AdminPropertyRecordSchema = PublicPropertySchema.omit({
  publicStatus: true,
})
  .extend({
    status: PropertyStatusSchema,
    ownerName: z.string().min(1),
    ownerPhone: z.string().min(8),
    exactMapsUrl: z.string().url(),
    netPrice: z.number().positive().optional(),
    commissionAgreement: z.string().min(1),
    internalNotes: z.string().optional(),
    watermarkEnabled: z.boolean().default(true),
  })
  .strict();

export type AdminPropertyRecord = z.infer<typeof AdminPropertyRecordSchema>;

export const PropertyFormSchema = z.object({
  title: z.string().min(5, "Judul rumah minimal 5 karakter"),
  description: z.string().min(15, "Deskripsi minimal 15 karakter"),
  price: z.coerce.number().positive("Harga harus lebih dari 0"),
  priceType: PriceTypeSchema,
  district: z.string().min(2, "Kecamatan wajib diisi"),
  city: z.string().min(2, "Kota wajib diisi"),
  areaLabel: z.string().min(2, "Label area publik wajib diisi"),
  areaCenterLat: z.coerce.number().min(-90).max(90),
  areaCenterLng: z.coerce.number().min(-180).max(180),
  areaRadiusMeters: z.coerce.number().positive().default(500),
  landArea: z.coerce.number().positive("Luas tanah wajib diisi"),
  buildingArea: z.coerce.number().positive("Luas bangunan wajib diisi"),
  dimensions: z.string().optional(),
  bedrooms: z.coerce.number().int().nonnegative(),
  bathrooms: z.coerce.number().int().nonnegative(),
  floors: z.coerce.number().int().positive(),
  carport: z.coerce.number().int().nonnegative(),
  furnish: FurnishTypeSchema,
  projectType: ProjectTypeSchema,
  electricity: z.coerce.number().int().positive("Daya listrik wajib diisi"),
  waterSource: WaterSourceSchema,
  roadAccess: RoadAccessSchema,
  floodFree: z.boolean(),
  floodNote: z.string().optional(),
  facing: z.string().min(2, "Arah hadap wajib diisi"),
  certificate: CertificateTypeSchema,
  buildingPermit: BuildingPermitSchema,
  isCornerLot: z.boolean().default(false),
  images: z.array(z.string().url()).min(1, "Minimal 1 foto rumah"),
  features: z.array(z.string()).default([]),
  ownerName: z.string().min(2, "Nama pemilik wajib diisi"),
  ownerPhone: z.string().min(8, "Nomor telepon pemilik wajib diisi"),
  exactMapsUrl: z.string().url("Masukkan tautan Google Maps yang valid"),
  netPrice: z.coerce.number().positive().optional(),
  commissionAgreement: z.string().min(2, "Catatan komisi wajib diisi"),
  internalNotes: z.string().optional(),
  watermarkEnabled: z.boolean().default(true),
});

export type PropertyFormValues = z.infer<typeof PropertyFormSchema>;

export function mapAdminToPublicStatus(
  status: PropertyStatus
): PublicPropertyStatus | null {
  switch (status) {
    case "DRAFT":
    case "ARCHIVED":
      return null;
    case "AVAILABLE":
    case "SURVEY_BOOKED":
      return "AVAILABLE";
    case "NEGOTIATION":
    case "DP_BOOKING":
    case "KPR_PROCESS":
    case "CASH_PROCESS":
      return "NEGOTIATION";
    case "SOLD":
      return "SOLD";
  }
}

/**
 * Mengonversi record admin menjadi PublicProperty yang lolos validasi strict Zod.
 * Mengembalikan null jika status tidak boleh tayang publik (DRAFT / ARCHIVED).
 */
export function toPublicProperty(
  record: AdminPropertyRecord
): PublicProperty | null {
  const publicStatus = mapAdminToPublicStatus(record.status);
  if (!publicStatus) return null;

  return PublicPropertySchema.parse({
    id: record.id,
    code: record.code,
    slug: record.slug,
    title: record.title,
    description: record.description,
    price: record.price,
    priceType: record.priceType,
    district: record.district,
    city: record.city,
    areaLabel: record.areaLabel,
    areaCenterLat: record.areaCenterLat,
    areaCenterLng: record.areaCenterLng,
    areaRadiusMeters: record.areaRadiusMeters,
    landArea: record.landArea,
    buildingArea: record.buildingArea,
    dimensions: record.dimensions,
    bedrooms: record.bedrooms,
    bathrooms: record.bathrooms,
    floors: record.floors,
    carport: record.carport,
    furnish: record.furnish,
    projectType: record.projectType,
    electricity: record.electricity,
    waterSource: record.waterSource,
    roadAccess: record.roadAccess,
    floodFree: record.floodFree,
    floodNote: record.floodNote,
    facing: record.facing,
    certificate: record.certificate,
    buildingPermit: record.buildingPermit,
    isCornerLot: record.isCornerLot,
    images: record.images,
    features: record.features,
    priceHistory: record.priceHistory,
    publicStatus,
    lastVerifiedAt: record.lastVerifiedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  });
}
