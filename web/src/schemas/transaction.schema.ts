import { z } from "zod";

export const PaymentSchemeSchema = z.enum(["CASH", "KPR"]);
export type PaymentScheme = z.infer<typeof PaymentSchemeSchema>;

export const KPR_STAGES = [
  "DP_BOOKING",
  "COLLECTING_DOCS",
  "BANK_SP3K",
  "AKAD_DISBURSEMENT",
  "COMMISSION_RECEIVED",
  "SOLD",
] as const;

export const CASH_STAGES = [
  "DP_BOOKING",
  "NOTARY_CHECK",
  "FULL_PAYMENT_OWNER",
  "COMMISSION_RECEIVED",
  "SOLD",
] as const;

export const TransactionStageSchema = z.enum([
  "DP_BOOKING",
  "COLLECTING_DOCS",
  "BANK_SP3K",
  "AKAD_DISBURSEMENT",
  "NOTARY_CHECK",
  "FULL_PAYMENT_OWNER",
  "COMMISSION_RECEIVED",
  "SOLD",
]);

export type TransactionStage = z.infer<typeof TransactionStageSchema>;

export const TRANSACTION_STAGE_LABELS: Record<TransactionStage, string> = {
  DP_BOOKING: "Booking / DP",
  COLLECTING_DOCS: "Kumpulkan Berkas",
  BANK_SP3K: "Pengajuan & SP3K Bank",
  AKAD_DISBURSEMENT: "Akad & Bank Cair ke Owner",
  NOTARY_CHECK: "Cek Surat di Notaris",
  FULL_PAYMENT_OWNER: "Pelunasan ke Owner",
  COMMISSION_RECEIVED: "Fee Komisi Diterima",
  SOLD: "Selesai (Terjual)",
};

export const KprChecklistItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  checked: z.boolean(),
});

export type KprChecklistItem = z.infer<typeof KprChecklistItemSchema>;

export const TransactionSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  propertyCode: z.string(),
  propertyTitle: z.string(),
  propertyDistrict: z.string(),
  buyerName: z.string().min(2),
  buyerPhone: z.string().min(8),
  ownerName: z.string().min(2),
  scheme: PaymentSchemeSchema,
  stage: TransactionStageSchema,
  dealPrice: z.number().positive(),
  dpAmount: z.number().nonnegative(),
  estimatedTaxNotary: z.number().nonnegative(),
  commissionAmount: z.number().nonnegative(),
  commissionPaid: z.boolean().default(false),
  bankName: z.string().optional(),
  deadlineDate: z.string().optional(),
  checklist: z.array(KprChecklistItemSchema).default([]),
  notes: z.string().optional(),
  startedAt: z.string(),
  completedAt: z.string().optional(),
});

export type Transaction = z.infer<typeof TransactionSchema>;
