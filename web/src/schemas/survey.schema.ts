import { z } from "zod";

export const SurveyStatusSchema = z.enum([
  "SCHEDULED",
  "COMPLETED_NEED_FOLLOWUP",
  "MATCHED",
  "NOT_MATCHED",
  "CANCELLED",
]);

export type SurveyStatus = z.infer<typeof SurveyStatusSchema>;

export const SURVEY_STATUS_LABELS: Record<SurveyStatus, string> = {
  SCHEDULED: "Akan Datang",
  COMPLETED_NEED_FOLLOWUP: "Selesai — Perlu Catatan",
  MATCHED: "Cocok (Lanjut Nego)",
  NOT_MATCHED: "Kurang Cocok",
  CANCELLED: "Dibatalkan",
};

export const RejectionReasonSchema = z.enum([
  "HARGA_KEMAHALAN",
  "KAMAR_KURANG",
  "AKSES_SEMPIT",
  "LOKASI_JAUH",
  "KONDISI_SURAT",
]);

export type RejectionReason = z.infer<typeof RejectionReasonSchema>;

export const REJECTION_REASON_LABELS: Record<RejectionReason, string> = {
  HARGA_KEMAHALAN: "Harga Kemahalan",
  KAMAR_KURANG: "Kamar Kurang",
  AKSES_SEMPIT: "Akses Mobil Sempit",
  LOKASI_JAUH: "Lokasi Terlalu Jauh",
  KONDISI_SURAT: "Kurang Sreg Kondisi / Surat",
};

export const SurveySchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  propertyCode: z.string(),
  propertyTitle: z.string(),
  propertyDistrict: z.string(),
  propertyPrice: z.number().positive(),
  buyerName: z.string().min(2),
  buyerPhone: z.string().min(8),
  buyerRequestId: z.string().optional(),
  scheduledAt: z.string(),
  status: SurveyStatusSchema,
  exactMapsUrl: z.string().url(),
  rejectionReasons: z.array(RejectionReasonSchema).default([]),
  recommendedPropertyIds: z.array(z.string()).default([]),
  notes: z.string().optional(),
  createdAt: z.string(),
});

export type Survey = z.infer<typeof SurveySchema>;
