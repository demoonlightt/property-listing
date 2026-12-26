"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CalendarClock,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  ReceiptText,
  Users,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "cn";

/**
 * Maksimal 6 menu sidebar yang jelas dan ramah orang awam.
 */
const ADMIN_NAV = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  { href: "/admin/listings", label: "Kelola Rumah", icon: Building2 },
  { href: "/admin/drafts", label: "Draf Telegram", icon: MessageSquarePlus },
  { href: "/admin/buyers", label: "Permintaan Pembeli", icon: Users },
  { href: "/admin/surveys", label: "Jadwal Survei", icon: CalendarClock },
  { href: "/admin/transactions", label: "Transaksi & KPR", icon: ReceiptText },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, authReady, adminName, logout, drafts } =
    useAdminStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";
  const pendingDraftCount = drafts.filter(
    (d) => d.status === "PENDING_REVIEW"
  ).length;

  useEffect(() => {
    if (!authReady) return;
    if (!isAuthenticated && !isLoginPage) {
      router.replace("/admin/login");
    }
  }, [authReady, isAuthenticated, isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!authReady || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] px-4 text-sm text-[#5C635E]">
        Memeriksa akses admin...
      </div>
    );
  }

  function renderNavLinks(onNavigate?: () => void) {
    return (
      <nav className="flex flex-col gap-1" aria-label="Menu admin">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            "exact" in item && item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex h-11 items-center justify-between rounded-lg px-3.5 text-[15px] font-medium transition-colors",
                active
                  ? "bg-[#2F5D50] text-white"
                  : "text-[#1F2421] hover:bg-[#EFECE6]"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="size-4.5 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.href === "/admin/drafts" && pendingDraftCount > 0 && (
                <span
                  className={cn(
                    "tabular-nums-strict rounded-full px-2 py-0.5 text-xs font-semibold",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#FBF3E0] text-[#9A6B12]"
                  )}
                >
                  {pendingDraftCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#F7F5F0] text-[#1F2421]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E6E2D8] bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#E6E2D8] px-5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#2F5D50] text-white">
            <Home className="size-4" />
          </span>
          <div className="leading-tight">
            <p className="font-serif text-base font-semibold text-[#1F2421]">
              {siteConfig.brandName}
            </p>
            <p className="text-[11px] font-medium text-[#5C635E]">
              Ruang Kerja Admin
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5">{renderNavLinks()}</div>

        <div className="space-y-2 border-t border-[#E6E2D8] p-4">
          <Link
            href="/"
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] px-3 text-sm font-medium text-[#1F2421] transition-colors hover:bg-[#EFECE6]"
          >
            <ExternalLink className="size-4" />
            <span>Lihat Website Publik</span>
          </Link>
          <div className="flex items-center justify-between px-1 pt-1">
            <span className="truncate text-xs font-medium text-[#5C635E]">
              {adminName}
            </span>
            <button
              type="button"
              onClick={() => {
                logout();
                router.replace("/admin/login");
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B84A39] hover:underline"
            >
              <LogOut className="size-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E6E2D8] bg-white px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#2F5D50] text-white">
              <Home className="size-4" />
            </span>
            <span className="font-serif text-base font-semibold">
              Admin {siteConfig.brandName}
            </span>
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <button
                  type="button"
                  aria-label="Buka menu admin"
                  className="inline-flex size-11 items-center justify-center rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] text-[#1F2421]"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="flex w-[280px] flex-col border-r border-[#E6E2D8] bg-white p-0"
            >
              <SheetHeader className="border-b border-[#E6E2D8] px-5 py-4 text-left">
                <SheetTitle className="font-serif text-lg font-semibold">
                  {siteConfig.brandName} Admin
                </SheetTitle>
              </SheetHeader>
              <div className="flex-1 p-4">
                {renderNavLinks(() => setMobileOpen(false))}
              </div>
              <div className="space-y-2 border-t border-[#E6E2D8] p-4">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 items-center justify-center gap-2 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] text-sm font-medium text-[#1F2421]"
                >
                  <ExternalLink className="size-4" />
                  <span>Lihat Website Publik</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    router.replace("/admin/login");
                  }}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FCEEEB] text-sm font-semibold text-[#B84A39]"
                >
                  <LogOut className="size-4" />
                  <span>Keluar Admin</span>
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
