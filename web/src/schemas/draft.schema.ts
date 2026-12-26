import { z } from "zod";
import {
  BuildingPermitSchema,
  CertificateTypeSchema,
  PriceTypeSchema,
  ProjectTypeSchema,
  RoadAccessSchema,
} from "./property.schema";

export const DraftStatusSchema = z.enum([
  "PENDING_REVIEW",
  "SAVED_DRAFT",
  "PUBLISHED",
  "REJECTED",
]);

export type DraftStatus = z.infer<typeof DraftStatusSchema>;

export const DRAFT_STATUS_LABELS: Record<DraftStatus, string> = {
  PENDING_REVIEW: "Menunggu Cek",
  SAVED_DRAFT: "Disimpan Draf",
  PUBLISHED: "Sudah Tayang",
  REJECTED: "Ditolak / Hapus",
};

export const ParsedListingFieldsSchema = z.object({
  title: z.string().optional(),
  price: z.number().positive().optional(),
  priceType: PriceTypeSchema.optional(),
  district: z.string().optional(),
  landArea: z.number().positive().optional(),
  buildingArea: z.number().positive().optional(),
  bedrooms: z.number().int().nonnegative().optional(),
  bathrooms: z.number().int().nonnegative().optional(),
  electricity: z.number().int().positive().optional(),
  certificate: CertificateTypeSchema.optional(),
  buildingPermit: BuildingPermitSchema.optional(),
  projectType: ProjectTypeSchema.optional(),
  roadAccess: RoadAccessSchema.optional(),
  ownerName: z.string().optional(),
  ownerPhone: z.string().optional(),
  exactMapsUrl: z.string().optional(),
  notes: z.string().optional(),
});

export type ParsedListingFields = z.infer<typeof ParsedListingFieldsSchema>;

export const TelegramDraftSchema = z.object({
  id: z.string(),
  telegramMessageId: z.string(),
  senderName: z.string(),
  receivedAt: z.string(),
  rawMessage: z.string(),
  photos: z.array(z.string().url()),
  parsed: ParsedListingFieldsSchema,
  missingFields: z.array(z.string()),
  status: DraftStatusSchema,
});

export type TelegramDraft = z.infer<typeof TelegramDraftSchema>;
