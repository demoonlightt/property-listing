"use client";

import { useMemo, useState, type FormEvent } from "react";
import { MessageCircle, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl, formatRupiahShort } from "@/lib/format";
import { matchPropertiesForBuyer } from "@/lib/matching";
import {
  BUYER_PAYMENT_LABELS,
  BUYER_SOURCE_LABELS,
  type BuyerPaymentPlan,
  type BuyerRequest,
} from "@/schemas/buyer.schema";
import { toPublicProperty } from "@/schemas/property.schema";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

export default function AdminBuyersPage() {
  const { buyers, properties, addBuyer } = useAdminStore();
  const [selectedBuyer, setSelectedBuyer] = useState<BuyerRequest | null>(null);

  // New buyer form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [districts, setDistricts] = useState<string[]>([
    siteConfig.serviceAreas[0],
  ]);
  const [maxBudget, setMaxBudget] = useState(1_000_000_000);
  const [minBedrooms, setMinBedrooms] = useState(3);
  const [paymentPlan, setPaymentPlan] = useState<BuyerPaymentPlan>("KPR");
  const [twoCars, setTwoCars] = useState(true);
  const [notes, setNotes] = useState("");

  const publicAvailable = useMemo(
    () =>
      properties
        .map((p) => toPublicProperty(p))
        .filter((p): p is NonNullable<typeof p> => p !== null),
    [properties]
  );

  function toggleDistrict(area: string) {
    setDistricts((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  }

  function handleAddBuyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || districts.length === 0) {
      toast.error("Isi nama, nomor WA, dan minimal 1 area.");
      return;
    }
    addBuyer({
      id: `buyer-man-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      preferredDistricts: districts,
      maxBudget,
      minBedrooms,
      paymentPlan,
      mustHaveTwoCarAccess: twoCars,
      notes: notes.trim() || undefined,
      source: "TELEGRAM_GROUP",
      createdAt: new Date().toISOString(),
    });
    setName("");
    setPhone("");
    setNotes("");
    toast.success("Permintaan pembeli baru berhasil ditambahkan.");
  }

  const matchedForSelected = useMemo(
    () =>
      selectedBuyer
        ? matchPropertiesForBuyer(selectedBuyer, publicAvailable)
        : [],
    [selectedBuyer, publicAvailable]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl">
          Permintaan Pembeli
        </h1>
        <p className="mt-1 text-[15px] text-[#5C635E]">
          Cocokkan kebutuhan pembeli dengan rumah yang sedang tersedia.
        </p>
      </div>

      <Tabs defaultValue="list" className="space-y-5">
        <TabsList className="bg-[#EFECE6]">
          <TabsTrigger value="list" className="px-4 text-sm">
            Daftar Permintaan ({buyers.length})
          </TabsTrigger>
          <TabsTrigger value="add" className="px-4 text-sm">
            Tambah Permintaan Baru
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {buyers.map((buyer) => {
              const matches = matchPropertiesForBuyer(buyer, publicAvailable);
              return (
                <div
                  key={buyer.id}
                  className="flex flex-col rounded-2xl border border-[#E6E2D8] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-[#1F2421]">
                        {buyer.name}
                      </h2>
                      <p className="tabular-nums-strict text-xs text-[#5C635E]">
                        {buyer.phone} · {BUYER_SOURCE_LABELS[buyer.source]}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2F5D50]/10 px-2.5 py-1 text-xs font-semibold text-[#2F5D50]">
                      <Sparkles className="size-3" />
                      {matches.length} Rumah Cocok
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5 text-sm text-[#5C635E]">
                    <p>
                      Area:{" "}
                      <strong className="font-medium text-[#1F2421]">
                        {buyer.preferredDistricts.join(", ")}
                      </strong>
                    </p>
                    <p className="tabular-nums-strict">
                      Budget Maks:{" "}
                      <strong className="font-semibold text-[#1F2421]">
                        {formatRupiahShort(buyer.maxBudget)}
                      </strong>{" "}
                      · Min {buyer.minBedrooms} KT ·{" "}
                      {BUYER_PAYMENT_LABELS[buyer.paymentPlan]}
                    </p>
                    {buyer.notes && (
                      <p className="rounded-lg bg-[#F7F5F0] px-3 py-2 text-xs leading-relaxed">
                        {buyer.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedBuyer(buyer)}
                      className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-[#2F5D50] bg-white px-4 text-sm font-semibold text-[#2F5D50] transition-colors hover:bg-[#2F5D50] hover:text-white"
                    >
                      Lihat Kecocokan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="add">
          <form
            onSubmit={handleAddBuyer}
            className="max-w-2xl space-y-4 rounded-2xl border border-[#E6E2D8] bg-white p-5 sm:p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Nama Pembeli *</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Nomor WhatsApp *</Label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Area Pilihan</Label>
              <div className="flex flex-wrap gap-2">
                {siteConfig.serviceAreas.map((area) => {
                  const active = districts.includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleDistrict(area)}
                      className={cn(
                        "inline-flex h-9 items-center rounded-lg border px-3 text-xs font-medium",
                        active
                          ? "border-[#2F5D50] bg-[#2F5D50] text-white"
                          : "border-[#E6E2D8] bg-[#F7F5F0] text-[#1F2421]"
                      )}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Budget Maks (Rp)</Label>
                <Input
                  type="number"
                  step={50000000}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(Number(e.target.value))}
                  className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Min. Kamar</Label>
                <Input
                  type="number"
                  value={minBedrooms}
                  onChange={(e) => setMinBedrooms(Number(e.target.value))}
                  className="tabular-nums-strict h-11 border-[#E6E2D8] bg-[#F7F5F0]"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Skema Bayar</Label>
                <select
                  value={paymentPlan}
                  onChange={(e) =>
                    setPaymentPlan(e.target.value as BuyerPaymentPlan)
                  }
                  className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm"
                >
                  <option value="KPR">KPR</option>
                  <option value="CASH">Cash</option>
                  <option value="BELUM_YAKIN">Belum Yakin</option>
                </select>
              </div>
            </div>

            <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3.5 text-sm">
              <Checkbox
                checked={twoCars}
                onCheckedChange={(c) => setTwoCars(Boolean(c))}
              />
              <span>Wajib akses masuk 2 mobil</span>
            </label>

            <div className="space-y-1.5">
              <Label>Catatan Tambahan</Label>
              <Textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="border-[#E6E2D8] bg-[#F7F5F0]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2F5D50] px-5 text-sm font-semibold text-white hover:bg-[#244A40]"
            >
              <Plus className="size-4" />
              <span>Simpan Permintaan Pembeli</span>
            </button>
          </form>
        </TabsContent>
      </Tabs>

      {/* Side Sheet Kecocokan */}
      <Sheet
        open={Boolean(selectedBuyer)}
        onOpenChange={(open) => !open && setSelectedBuyer(null)}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto border-l border-[#E6E2D8] bg-[#F7F5F0] p-0 sm:max-w-md"
        >
          {selectedBuyer && (
            <div className="p-5">
              <SheetHeader className="border-b border-[#E6E2D8] p-0 pb-4 text-left">
                <SheetTitle className="font-serif text-xl font-semibold text-[#1F2421]">
                  Kecocokan untuk {selectedBuyer.name}
                </SheetTitle>
                <p className="tabular-nums-strict text-xs text-[#5C635E]">
                  {selectedBuyer.preferredDistricts.join(", ")} · Maks{" "}
                  {formatRupiahShort(selectedBuyer.maxBudget)}
                </p>
              </SheetHeader>

              <div className="mt-4 space-y-3">
                {matchedForSelected.length === 0 ? (
                  <p className="rounded-xl bg-white p-4 text-sm text-[#5C635E]">
                    Belum ada unit tersedia yang cocok dengan kriteria ini.
                  </p>
                ) : (
                  matchedForSelected.map(({ item, reasons }) => {
                    const offerMsg = [
                      `Halo ${selectedBuyer.name}, saya dari ${siteConfig.brandName}.`,
                      `Ada rumah yang sesuai dengan kriteria Anda:`,
                      `${item.title} (${item.code})`,
                      `Harga: ${formatRupiahShort(item.price)} · LT ${item.landArea} / LB ${item.buildingArea}`,
                      `Link detail: ${siteConfig.siteUrl}/rumah/${item.slug}`,
                      "",
                      "Apakah berkenan dijadwalkan survei?",
                    ].join("\n");

                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#E6E2D8] bg-white p-4"
                      >
                        <p className="text-sm font-semibold text-[#1F2421]">
                          {item.title}
                        </p>
                        <p className="tabular-nums-strict mt-1 text-sm font-bold text-[#2F5D50]">
                          {formatRupiahShort(item.price)} · {item.district}
                        </p>
                        <p className="mt-1.5 text-xs text-[#5C635E]">
                          {reasons.join(" · ")}
                        </p>
                        <a
                          href={buildWhatsAppUrl(offerMsg, selectedBuyer.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2F5D50] px-3 text-xs font-semibold text-white hover:bg-[#244A40]"
                        >
                          <MessageCircle className="size-3.5" />
                          <span>Kirim Penawaran via WA</span>
                        </a>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
