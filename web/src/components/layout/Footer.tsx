import Link from "next/link";
import { Clock, Home, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { generateSlug } from "@/lib/format";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E6E2D8] bg-[#EFECE6]/60 text-[#1F2421]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand & Service info */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#2F5D50] text-white">
                <Home className="size-4" />
              </span>
              <span className="font-serif text-lg font-semibold">
                {siteConfig.brandName}
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#5C635E]">
              {siteConfig.brandTagline} Pendampingan langsung bersama{" "}
              <span className="font-medium text-[#1F2421]">
                {siteConfig.consultantName}
              </span>{" "}
              untuk wilayah {siteConfig.primaryCity}.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-[#5C635E]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#2F5D50]" />
                <span>{siteConfig.officeAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-[#2F5D50]" />
                <span className="tabular-nums-strict">{siteConfig.phoneDisplay}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-[#2F5D50]" />
                <span>{siteConfig.email}</span>
              </li>
            </ul>
          </div>

          {/* Popular Areas */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#1F2421]">
              Area Layanan Populer
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[15px]">
              {siteConfig.serviceAreas.map((area) => (
                <li key={area}>
                  <Link
                    href={`/area/${generateSlug(area)}`}
                    className="text-[#5C635E] transition-colors hover:text-[#2F5D50]"
                  >
                    {area}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Operating Hours & Quick links */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#1F2421]">
              Jam Operasional
            </h3>
            <div className="mt-3 flex items-start gap-2.5 text-[15px] text-[#5C635E]">
              <Clock className="mt-0.5 size-4 shrink-0 text-[#2F5D50]" />
              <div>
                <p className="font-medium text-[#1F2421]">
                  {siteConfig.operatingHours}
                </p>
                <p className="mt-1 text-sm leading-relaxed">
                  {siteConfig.surveyHours}.
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-col gap-2 text-[15px]">
              <Link
                href="/rumah"
                className="text-[#5C635E] transition-colors hover:text-[#2F5D50]"
              >
                Lihat Semua Rumah
              </Link>
              <Link
                href="/request"
                className="text-[#5C635E] transition-colors hover:text-[#2F5D50]"
              >
                Form Titip Cari Rumah
              </Link>
            </div>
          </div>
        </div>

        {/* Disclaimer + bottom bar */}
        <div className="mt-10 border-t border-[#E6E2D8] pt-6">
          <p className="text-xs leading-relaxed text-[#5C635E]">
            <strong>Catatan:</strong> {siteConfig.disclaimer}
          </p>
          <div className="mt-4 flex flex-col items-start justify-between gap-3 text-xs text-[#5C635E] sm:flex-row sm:items-center">
            <p>
              © 2026 {siteConfig.brandName}. Hak cipta dilindungi.
            </p>
            <Link
              href="/admin/login"
              className="text-[#5C635E] underline-offset-4 transition-colors hover:text-[#2F5D50] hover:underline"
            >
              Masuk Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
