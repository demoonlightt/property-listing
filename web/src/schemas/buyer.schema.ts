import { z } from "zod";

export const BuyerPaymentPlanSchema = z.enum(["CASH", "KPR", "BELUM_YAKIN"]);
export type BuyerPaymentPlan = z.infer<typeof BuyerPaymentPlanSchema>;

export const BUYER_PAYMENT_LABELS: Record<BuyerPaymentPlan, string> = {
  CASH: "Cash",
  KPR: "KPR",
  BELUM_YAKIN: "Belum Yakin",
};

export const BuyerSourceSchema = z.enum([
  "WEB_FORM",
  "CHATBOT",
  "TELEGRAM_GROUP",
  "SURVEY_FOLLOWUP",
]);
export type BuyerSource = z.infer<typeof BuyerSourceSchema>;

export const BUYER_SOURCE_LABELS: Record<BuyerSource, string> = {
  WEB_FORM: "Form Website",
  CHATBOT: "Asisten Cari Rumah",
  TELEGRAM_GROUP: "Grup Request Telegram",
  SURVEY_FOLLOWUP: "Tindak Lanjut Survei",
};

export const BuyerRequestSchema = z.object({
  id: z.string(),
  name: z.string().min(2),
  phone: z.string().min(8),
  preferredDistricts: z.array(z.string()).min(1),
  minBudget: z.number().nonnegative().optional(),
  maxBudget: z.number().positive(),
  minBedrooms: z.number().int().positive(),
  paymentPlan: BuyerPaymentPlanSchema,
  mustHaveTwoCarAccess: z.boolean().default(false),
  notes: z.string().optional(),
  source: BuyerSourceSchema,
  createdAt: z.string(),
});

export type BuyerRequest = z.infer<typeof BuyerRequestSchema>;

export const BuyerRequestFormSchema = z.object({
  name: z.string().min(2, "Nama lengkap wajib diisi"),
  phone: z
    .string()
    .min(9, "Nomor WhatsApp minimal 9 digit")
    .regex(/^[0-9+\-\s]+$/, "Format nomor WhatsApp tidak valid"),
  preferredDistricts: z
    .array(z.string())
    .min(1, "Pilih minimal satu area yang diinginkan"),
  minBudget: z.coerce.number().nonnegative().optional(),
  maxBudget: z.coerce.number().positive("Masukkan batas budget yang valid"),
  minBedrooms: z.coerce.number().int().min(1, "Minimal 1 kamar tidur"),
  paymentPlan: BuyerPaymentPlanSchema,
  mustHaveTwoCarAccess: z.boolean().default(false),
  notes: z.string().optional(),
});

export type BuyerRequestFormValues = z.infer<typeof BuyerRequestFormSchema>;
