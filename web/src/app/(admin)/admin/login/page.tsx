"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, Info, Lock } from "lucide-react";
import { toast } from "sonner";
import {
  DEMO_ADMIN_ACCOUNT,
  useAdminStore,
} from "@/components/admin/AdminStoreProvider";
import { siteConfig } from "@/config/site";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAdminStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const ok = login(email, password);
    if (!ok) {
      setError("Email atau kata sandi belum cocok. Gunakan akun demo di bawah.");
      return;
    }
    toast.success("Berhasil masuk ke ruang kerja admin.");
    router.replace("/admin");
  }

  function fillDemo() {
    setEmail(DEMO_ADMIN_ACCOUNT.email);
    setPassword(DEMO_ADMIN_ACCOUNT.password);
    setError("");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F5F0] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E6E2D8] bg-white p-6 shadow-[0_8px_30px_-16px_rgba(31,36,33,0.12)] sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#2F5D50] text-white">
            <Home className="size-5" />
          </span>
          <div>
            <h1 className="font-serif text-xl font-semibold text-[#1F2421]">
              Masuk Admin {siteConfig.brandName}
            </h1>
            <p className="text-xs text-[#5C635E]">
              Khusus pengelola listing & jadwal survei
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-email" className="text-sm font-semibold">
              Email Admin
            </Label>
            <Input
              id="admin-email"
              type="email"
              required
              placeholder="admin@rumahteduh.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 border-[#E6E2D8] bg-[#F7F5F0] text-[15px] focus-visible:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-password" className="text-sm font-semibold">
              Kata Sandi
            </Label>
            <Input
              id="admin-password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 border-[#E6E2D8] bg-[#F7F5F0] text-[15px] focus-visible:bg-white"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-[#FCEEEB] px-3 py-2 text-xs font-medium text-[#B84A39]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#2F5D50] text-[15px] font-semibold text-white transition-colors hover:bg-[#244A40]"
          >
            <Lock className="size-4" />
            <span>Masuk ke Dashboard</span>
          </button>
        </form>

        {/* Info Akun Demo */}
        <div className="mt-5 rounded-xl border border-[#D99B26]/30 bg-[#FBF3E0] p-4 text-xs text-[#6B4B0E]">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 size-4 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold">Akun Demo (Fase Frontend)</p>
              <p className="mt-1">
                Email:{" "}
                <strong className="font-mono">{DEMO_ADMIN_ACCOUNT.email}</strong>
                <br />
                Sandi:{" "}
                <strong className="font-mono">
                  {DEMO_ADMIN_ACCOUNT.password}
                </strong>
              </p>
              <button
                type="button"
                onClick={fillDemo}
                className="mt-2.5 inline-flex h-8 items-center rounded-md bg-white px-3 text-xs font-semibold text-[#1F2421] shadow-xs hover:bg-[#F7F5F0]"
              >
                Isi Otomatis Akun Demo
              </button>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-[#5C635E]">
          <Link href="/" className="hover:text-[#2F5D50] hover:underline">
            ← Kembali ke Halaman Publik
          </Link>
        </p>
      </div>
    </div>
  );
}
