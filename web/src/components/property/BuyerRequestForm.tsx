"use client";

import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, MessageCircle, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { ListingCard } from "@/components/property/ListingCard";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl, formatRupiahShort } from "@/lib/format";
import { matchPropertiesForBuyer } from "@/lib/matching";
import {
  BUYER_PAYMENT_LABELS,
  BuyerPaymentPlanSchema,
  type BuyerRequest,
} from "@/schemas/buyer.schema";
import type { PublicProperty } from "@/schemas/property.schema";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

const FormSchema = z.object({
  name: z.string().min(2, "Nama lengkap wajib diisi"),
  phone: z
    .string()
    .min(9, "Nomor WhatsApp minimal 9 digit")
    .regex(/^[0-9+\-\s]+$/, "Format nomor WhatsApp tidak valid"),
  preferredDistricts: z
    .array(z.string())
    .min(1, "Pilih minimal satu area yang diinginkan"),
  maxBudget: z
    .number()
    .positive("Masukkan batas budget yang valid"),
  minBedrooms: z.number().int().min(1, "Minimal 1 kamar tidur"),
  paymentPlan: BuyerPaymentPlanSchema,
  mustHaveTwoCarAccess: z.boolean(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof FormSchema>;

const BUDGET_PRESETS = [
  { value: 600_000_000, label: "≤ Rp 600 jt" },
  { value: 900_000_000, label: "≤ Rp 900 jt" },
  { value: 1_300_000_000, label: "≤ Rp 1,3 M" },
  { value: 1_800_000_000, label: "≤ Rp 1,8 M" },
] as const;

export function BuyerRequestForm({
  catalog,
  initialDistrict,
  initialMaxBudget,
}: {
  catalog: PublicProperty[];
  initialDistrict?: string;
  initialMaxBudget?: number;
}) {
  const [submitted, setSubmitted] = useState<BuyerRequest | null>(null);

  const validInitialDistrict =
    initialDistrict &&
    siteConfig.serviceAreas.some(
      (a) => a.toLowerCase() === initialDistrict.toLowerCase()
    )
      ? siteConfig.serviceAreas.find(
          (a) => a.toLowerCase() === initialDistrict.toLowerCase()
        )
      : undefined;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: "",
      phone: "",
      preferredDistricts: validInitialDistrict ? [validInitialDistrict] : [],
      maxBudget:
        initialMaxBudget && initialMaxBudget > 0
          ? initialMaxBudget
          : 1_000_000_000,
      minBedrooms: 3,
      paymentPlan: "KPR",
      mustHaveTwoCarAccess: true,
      notes: "",
    },
  });

  const selectedDistricts = watch("preferredDistricts");
  const selectedPayment = watch("paymentPlan");
  const currentMaxBudget = watch("maxBudget");
  const mustHaveTwoCarAccess = watch("mustHaveTwoCarAccess");

  function toggleDistrict(area: string) {
    const exists = selectedDistricts.includes(area);
    const next = exists
      ? selectedDistricts.filter((d) => d !== area)
      : [...selectedDistricts, area];
    setValue("preferredDistricts", next, { shouldValidate: true });
  }

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    const requestRecord: BuyerRequest = {
      id: `req-${Date.now()}`,
      name: data.name.trim(),
      phone: data.phone.trim(),
      preferredDistricts: data.preferredDistricts,
      maxBudget: data.maxBudget,
      minBedrooms: data.minBedrooms,
      paymentPlan: data.paymentPlan,
      mustHaveTwoCarAccess: data.mustHaveTwoCarAccess,
      notes: data.notes?.trim() || undefined,
      source: "WEB_FORM",
      createdAt: new Date().toISOString(),
    };

    setSubmitted(requestRecord);
    toast.success("Kriteria rumah Anda berhasil dicatat.");
  };

  if (submitted) {
    const matches = matchPropertiesForBuyer(submitted, catalog).slice(0, 3);
    const summaryText = [
      `Halo ${siteConfig.brandName}, saya baru saja mengisi form Titip Cari Rumah:`,
      `Nama: ${submitted.name}`,
      `Area: ${submitted.preferredDistricts.join(", ")}`,
      `Budget Maksimal: ${formatRupiahShort(submitted.maxBudget)}`,
      `Minimal Kamar: ${submitted.minBedrooms} KT`,
      `Skema Bayar: ${BUYER_PAYMENT_LABELS[submitted.paymentPlan]}`,
      submitted.mustHaveTwoCarAccess ? "Kebutuhan: Wajib akses 2 mobil" : "",
      submitted.notes ? `Catatan: ${submitted.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return (
      <div className="space-y-8">
        <div className="rounded-2xl border border-[#2F5D50]/25 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#2F5D50]/10 text-[#2F5D50]">
              <CheckCircle2 className="size-6" />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421]">
                Terima kasih, {submitted.name}
              </h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#5C635E]">
                Kriteria pencarian Anda sudah kami simpan. Kami akan menghubungi
                Anda melalui WhatsApp apabila ada rumah baru yang sesuai.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 rounded-xl bg-[#F7F5F0] p-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-[#5C635E]">Area Pilihan</span>
              <p className="mt-0.5 font-semibold text-[#1F2421]">
                {submitted.preferredDistricts.join(", ")}
              </p>
            </div>
            <div>
              <span className="text-[#5C635E]">Budget Maksimal</span>
              <p className="tabular-nums-strict mt-0.5 font-semibold text-[#1F2421]">
                {formatRupiahShort(submitted.maxBudget)}
              </p>
            </div>
            <div>
              <span className="text-[#5C635E]">Minimal Kamar Tidur</span>
              <p className="tabular-nums-strict mt-0.5 font-semibold text-[#1F2421]">
                {submitted.minBedrooms} kamar
              </p>
            </div>
            <div>
              <span className="text-[#5C635E]">Skema Bayar</span>
              <p className="mt-0.5 font-semibold text-[#1F2421]">
                {BUYER_PAYMENT_LABELS[submitted.paymentPlan]}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={buildWhatsAppUrl(summaryText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#2F5D50] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#244A40]"
            >
              <MessageCircle className="size-4" />
              <span>Kirim Ringkasan ke WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmitted(null);
                reset();
              }}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#E6E2D8] bg-white px-5 text-[15px] font-medium text-[#1F2421] transition-colors hover:bg-[#EFECE6]"
            >
              <RotateCcw className="size-4" />
              <span>Ubah Kriteria</span>
            </button>
          </div>
        </div>

        {/* Pratinjau Kecocokan Langsung */}
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#1F2421]">
            {matches.length > 0
              ? `Ada ${matches.length} rumah di katalog yang langsung cocok`
              : "Belum ada unit yang pas persis saat ini"}
          </h3>
          <p className="mt-1.5 text-[15px] text-[#5C635E]">
            {matches.length > 0
              ? "Berikut pilihan yang paling mendekati kriteria yang baru saja Anda kirim."
              : "Kami akan memantau listing masuk baru dan mengabari Anda begitu ada kecocokan."}
          </p>

          {matches.length > 0 && (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {matches.map(({ item, reasons }) => (
                <div key={item.id} className="flex flex-col gap-2">
                  <ListingCard property={item} />
                  {reasons.length > 0 && (
                    <p className="px-1 text-xs text-[#2F5D50]">
                      Cocok: {reasons.join(" · ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-8"
      noValidate
    >
      <div className="grid gap-6">
        {/* Identitas */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="req-name" className="text-sm font-semibold text-[#1F2421]">
              Nama Lengkap
            </Label>
            <Input
              id="req-name"
              placeholder="Contoh: Rizky Pratama"
              className="h-11 border-[#E6E2D8] bg-[#F7F5F0] text-[15px] focus-visible:bg-white"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs font-medium text-[#B84A39]">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="req-phone" className="text-sm font-semibold text-[#1F2421]">
              Nomor WhatsApp
            </Label>
            <Input
              id="req-phone"
              type="tel"
              placeholder="Contoh: 081234567890"
              className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0] text-[15px] focus-visible:bg-white"
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-xs font-medium text-[#B84A39]">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        {/* Area Diinginkan */}
        <div className="space-y-2.5">
          <Label className="text-sm font-semibold text-[#1F2421]">
            Area yang Diinginkan <span className="font-normal text-[#5C635E]">(boleh pilih lebih dari satu)</span>
          </Label>
          <div className="flex flex-wrap gap-2">
            {siteConfig.serviceAreas.map((area) => {
              const active = selectedDistricts.includes(area);
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => toggleDistrict(area)}
                  className={cn(
                    "inline-flex h-10 items-center rounded-lg border px-3.5 text-sm font-medium transition-colors",
                    active
                      ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                      : "border-[#E6E2D8] bg-[#F7F5F0] text-[#1F2421] hover:border-[#2F5D50]/50"
                  )}
                >
                  {area}
                </button>
              );
            })}
          </div>
          {errors.preferredDistricts && (
            <p className="text-xs font-medium text-[#B84A39]">
              {errors.preferredDistricts.message}
            </p>
          )}
        </div>

        {/* Budget */}
        <div className="space-y-2.5">
          <Label htmlFor="req-budget" className="text-sm font-semibold text-[#1F2421]">
            Batas Budget Maksimal
          </Label>
          <div className="flex flex-wrap gap-2">
            {BUDGET_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() =>
                  setValue("maxBudget", preset.value, { shouldValidate: true })
                }
                className={cn(
                  "tabular-nums-strict inline-flex h-9 items-center rounded-lg border px-3 text-xs font-medium transition-colors",
                  currentMaxBudget === preset.value
                    ? "border-[#2F5D50] bg-[#2F5D50]/10 text-[#2F5D50]"
                    : "border-[#E6E2D8] bg-white text-[#5C635E] hover:bg-[#EFECE6]"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
            <Input
              id="req-budget"
              type="number"
              step={10000000}
              className="tabular-nums-strict h-11 max-w-xs border-[#E6E2D8] bg-[#F7F5F0] text-[15px] focus-visible:bg-white"
              {...register("maxBudget", { valueAsNumber: true })}
            />
            <span className="tabular-nums-strict text-sm text-[#5C635E]">
              {Number.isFinite(currentMaxBudget) && currentMaxBudget > 0
                ? formatRupiahShort(currentMaxBudget)
                : ""}
            </span>
          </div>
          {errors.maxBudget && (
            <p className="text-xs font-medium text-[#B84A39]">
              {errors.maxBudget.message}
            </p>
          )}
        </div>

        {/* Kamar Tidur & Skema Bayar */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="req-bedrooms" className="text-sm font-semibold text-[#1F2421]">
              Minimal Kamar Tidur
            </Label>
            <select
              id="req-bedrooms"
              className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-[15px] text-[#1F2421] outline-none transition-colors focus:border-[#2F5D50] focus:bg-white"
              {...register("minBedrooms", { valueAsNumber: true })}
            >
              <option value={2}>Minimal 2 kamar tidur</option>
              <option value={3}>Minimal 3 kamar tidur</option>
              <option value={4}>Minimal 4 kamar tidur</option>
              <option value={5}>Minimal 5 kamar tidur</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-[#1F2421]">
              Rencana Skema Bayar
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {(["KPR", "CASH", "BELUM_YAKIN"] as const).map((plan) => (
                <button
                  key={plan}
                  type="button"
                  onClick={() =>
                    setValue("paymentPlan", plan, { shouldValidate: true })
                  }
                  className={cn(
                    "inline-flex h-11 items-center justify-center rounded-lg border px-2 text-sm font-medium transition-colors",
                    selectedPayment === plan
                      ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                      : "border-[#E6E2D8] bg-[#F7F5F0] text-[#1F2421] hover:border-[#2F5D50]/50"
                  )}
                >
                  {BUYER_PAYMENT_LABELS[plan]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Akses 2 mobil */}
        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[#E6E2D8] bg-[#F7F5F0] px-4 py-3 text-[15px] text-[#1F2421] transition-colors hover:bg-[#EFECE6]">
          <Checkbox
            checked={mustHaveTwoCarAccess}
            onCheckedChange={(checked) =>
              setValue("mustHaveTwoCarAccess", Boolean(checked))
            }
          />
          <span>Wajib akses jalan muat 2 mobil</span>
        </label>

        {/* Catatan */}
        <div className="space-y-2">
          <Label htmlFor="req-notes" className="text-sm font-semibold text-[#1F2421]">
            Catatan Khusus <span className="font-normal text-[#5C635E]">(opsional)</span>
          </Label>
          <Textarea
            id="req-notes"
            rows={3}
            placeholder="Contoh: bebas banjir, dekat stasiun, atau lebih suka rumah 1 lantai."
            className="border-[#E6E2D8] bg-[#F7F5F0] text-[15px] focus-visible:bg-white"
            {...register("notes")}
          />
        </div>

        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center rounded-lg bg-[#2F5D50] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#244A40]"
        >
          Kirim Kriteria & Lihat Kecocokan
        </button>

        <p className="text-center text-xs text-[#5C635E]">
          Data Anda hanya digunakan untuk menghubungi terkait rekomendasi rumah
          yang sesuai.
        </p>
      </div>
    </form>
  );
}
