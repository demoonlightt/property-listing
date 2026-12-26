import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminStoreProvider } from "@/components/admin/AdminStoreProvider";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminStoreProvider>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-sm text-[#5C635E]">
            Memuat ruang kerja admin...
          </div>
        }
      >
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </AdminStoreProvider>
  );
}
