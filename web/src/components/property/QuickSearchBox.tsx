"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { siteConfig } from "@/config/site";

const PRICE_RANGES = [
  { value: "", label: "Semua Harga" },
  { value: "0-500000000", label: "< Rp 500 jt" },
  { value: "500000000-800000000", label: "Rp 500 – 800 jt" },
  { value: "800000000-1500000000", label: "Rp 800 jt – 1,5 M" },
  { value: "1500000000-", label: "> Rp 1,5 M" },
] as const;

export function QuickSearchBox() {
  const router = useRouter();
  const [district, setDistrict] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [certificate, setCertificate] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (district) params.set("district", district);
    if (priceRange) {
      const [min, max] = priceRange.split("-");
      if (min) params.set("minPrice", min);
      if (max) params.set("maxPrice", max);
    }
    if (certificate) params.set("certificate", certificate);

    const qs = params.toString();
    router.push(qs ? `/rumah?${qs}` : "/rumah");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-[0_8px_30px_-16px_rgba(31,36,33,0.12)] sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="hero-district"
            className="mb-1.5 block text-xs font-semibold text-[#5C635E]"
          >
            Area / Kecamatan
          </label>
          <select
            id="hero-district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-[15px] text-[#1F2421] outline-none transition-colors focus:border-[#2F5D50] focus:bg-white"
          >
            <option value="">Semua Area</option>
            {siteConfig.serviceAreas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="hero-price"
            className="mb-1.5 block text-xs font-semibold text-[#5C635E]"
          >
            Rentang Harga
          </label>
          <select
            id="hero-price"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-[15px] text-[#1F2421] outline-none transition-colors focus:border-[#2F5D50] focus:bg-white"
          >
            {PRICE_RANGES.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="hero-cert"
            className="mb-1.5 block text-xs font-semibold text-[#5C635E]"
          >
            Sertifikat
          </label>
          <select
            id="hero-cert"
            value={certificate}
            onChange={(e) => setCertificate(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-[15px] text-[#1F2421] outline-none transition-colors focus:border-[#2F5D50] focus:bg-white"
          >
            <option value="">Semua Surat</option>
            <option value="SHM">SHM</option>
            <option value="HGB">HGB</option>
            <option value="AJB">AJB</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#2F5D50] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#244A40]"
      >
        <Search className="size-4" />
        <span>Lihat Rumah</span>
      </button>
    </form>
  );
}
