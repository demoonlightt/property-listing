import { MOCK_PROPERTIES } from "@/data/mock/properties.mock";
import { findSimilarProperties, type MatchResult } from "@/lib/matching";
import {
  AdminPropertyRecordSchema,
  PublicPropertySchema,
  toPublicProperty,
  type AdminPropertyRecord,
  type CertificateType,
  type ProjectType,
  type PublicProperty,
  type RoadAccess,
} from "@/schemas/property.schema";
import type { RejectionReason } from "@/schemas/survey.schema";

export interface PublicPropertyFilter {
  query?: string;
  district?: string;
  minPrice?: number;
  maxPrice?: number;
  minLandArea?: number;
  minBuildingArea?: number;
  minBedrooms?: number;
  minBathrooms?: number;
  minElectricity?: number;
  certificate?: CertificateType;
  projectType?: ProjectType;
  roadAccess?: RoadAccess;
  floodFreeOnly?: boolean;
  includeSold?: boolean;
  sortBy?: "newest" | "price_asc" | "price_desc" | "land_desc";
}

function getAllPublicSafeRecords(): PublicProperty[] {
  const validatedAdmin = AdminPropertyRecordSchema.array().parse(MOCK_PROPERTIES);
  const publicList: PublicProperty[] = [];

  for (const record of validatedAdmin) {
    const safe = toPublicProperty(record);
    if (safe) publicList.push(PublicPropertySchema.parse(safe));
  }
  return publicList;
}

/**
 * Layer service publik — HANYA mengembalikan objek yang lolos PublicPropertySchema.
 * Data sensitif owner/shareloc/nett/komisi tidak pernah dikembalikan.
 */
export const propertyPublicService = {
  async list(filter: PublicPropertyFilter = {}): Promise<PublicProperty[]> {
    let items = getAllPublicSafeRecords();

    if (!filter.includeSold) {
      items = items.filter((p) => p.publicStatus !== "SOLD");
    }

    if (filter.query?.trim()) {
      const q = filter.query.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.areaLabel.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q)
      );
    }

    if (filter.district && filter.district !== "ALL") {
      items = items.filter(
        (p) => p.district.toLowerCase() === filter.district?.toLowerCase()
      );
    }

    if (typeof filter.minPrice === "number") {
      items = items.filter((p) => p.price >= filter.minPrice!);
    }
    if (typeof filter.maxPrice === "number") {
      items = items.filter((p) => p.price <= filter.maxPrice!);
    }
    if (typeof filter.minLandArea === "number") {
      items = items.filter((p) => p.landArea >= filter.minLandArea!);
    }
    if (typeof filter.minBuildingArea === "number") {
      items = items.filter((p) => p.buildingArea >= filter.minBuildingArea!);
    }
    if (typeof filter.minBedrooms === "number") {
      items = items.filter((p) => p.bedrooms >= filter.minBedrooms!);
    }
    if (typeof filter.minBathrooms === "number") {
      items = items.filter((p) => p.bathrooms >= filter.minBathrooms!);
    }
    if (typeof filter.minElectricity === "number") {
      items = items.filter((p) => p.electricity >= filter.minElectricity!);
    }
    if (filter.certificate) {
      items = items.filter((p) => p.certificate === filter.certificate);
    }
    if (filter.projectType) {
      items = items.filter((p) => p.projectType === filter.projectType);
    }
    if (filter.roadAccess) {
      items = items.filter((p) => p.roadAccess === filter.roadAccess);
    }
    if (filter.floodFreeOnly) {
      items = items.filter((p) => p.floodFree);
    }

    switch (filter.sortBy) {
      case "price_asc":
        items.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        items.sort((a, b) => b.price - a.price);
        break;
      case "land_desc":
        items.sort((a, b) => b.landArea - a.landArea);
        break;
      case "newest":
      default:
        items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }

    return PublicPropertySchema.array().parse(items);
  },

  async getBySlug(slug: string): Promise<PublicProperty | null> {
    const items = getAllPublicSafeRecords();
    const found = items.find((p) => p.slug === slug);
    return found ? PublicPropertySchema.parse(found) : null;
  },

  async getSoldPortfolio(limit = 3): Promise<PublicProperty[]> {
    const items = getAllPublicSafeRecords().filter(
      (p) => p.publicStatus === "SOLD"
    );
    return PublicPropertySchema.array().parse(items.slice(0, limit));
  },

  async getSimilar(
    property: PublicProperty,
    options?: { rejectionReasons?: RejectionReason[]; limit?: number }
  ): Promise<MatchResult<PublicProperty>[]> {
    const all = getAllPublicSafeRecords();
    return findSimilarProperties(property, all, options);
  },
};

/**
 * Layer service admin — hanya boleh dipanggil dari route /admin/*.
 */
export const propertyAdminService = {
  async listAll(): Promise<AdminPropertyRecord[]> {
    return AdminPropertyRecordSchema.array().parse(MOCK_PROPERTIES);
  },

  async getById(id: string): Promise<AdminPropertyRecord | null> {
    const found = MOCK_PROPERTIES.find((p) => p.id === id);
    return found ? AdminPropertyRecordSchema.parse(found) : null;
  },
};
