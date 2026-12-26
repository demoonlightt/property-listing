"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Menu, MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/format";
import { cn } from "cn";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/rumah", label: "Cari Rumah" },
  { href: "/request", label: "Titip Cari" },
  { href: "/#cara-kerja", label: "Cara Kerja" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const waUrl = buildWhatsAppUrl(
    `Halo ${siteConfig.brandName}, saya ingin konsultasi mencari rumah yang sesuai kriteria.`
  );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E6E2D8] bg-[#F7F5F0]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-[#1F2421] transition-opacity hover:opacity-85"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-[#2F5D50] text-white">
            <Home className="size-4.5" strokeWidth={2} />
          </span>
          <span className="font-serif text-lg font-semibold tracking-tight sm:text-xl">
            {siteConfig.brandName}
          </span>
        </Link>

        {/* Desktop Nav (max 4 items) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                  ? false
                  : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-[15px] font-medium transition-colors",
                  isActive
                    ? "bg-[#EFECE6] text-[#2F5D50]"
                    : "text-[#5C635E] hover:bg-[#EFECE6]/70 hover:text-[#1F2421]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2F5D50] px-4 text-[15px] font-medium text-white transition-colors hover:bg-[#244A40]"
          >
            <MessageCircle className="size-4" />
            <span>Hubungi WA</span>
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Hubungi WhatsApp"
            className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#2F5D50] px-3 text-sm font-medium text-white transition-colors hover:bg-[#244A40]"
          >
            <MessageCircle className="size-4" />
            <span className="hidden xs:inline">WA</span>
          </a>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <button
                  type="button"
                  aria-label="Buka menu navigasi"
                  className="inline-flex size-11 items-center justify-center rounded-lg border border-[#E6E2D8] bg-white text-[#1F2421] transition-colors hover:bg-[#EFECE6]"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[280px] border-l border-[#E6E2D8] bg-[#F7F5F0] p-0"
            >
              <SheetHeader className="border-b border-[#E6E2D8] px-5 py-4 text-left">
                <SheetTitle className="font-serif text-lg font-semibold text-[#1F2421]">
                  {siteConfig.brandName}
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-4" aria-label="Menu mobile">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : item.href.startsWith("/#")
                        ? false
                        : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex h-12 items-center rounded-lg px-4 text-base font-medium transition-colors",
                        isActive
                          ? "bg-[#EFECE6] text-[#2F5D50]"
                          : "text-[#1F2421] hover:bg-[#EFECE6]"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <div className="mt-4 border-t border-[#E6E2D8] pt-4">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#2F5D50] px-4 text-[15px] font-medium text-white transition-colors hover:bg-[#244A40]"
                  >
                    <MessageCircle className="size-4" />
                    <span>Hubungi via WhatsApp</span>
                  </a>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
