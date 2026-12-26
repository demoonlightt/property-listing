"use client";

import { use } from "react";
import Link from "next/link";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";

export default function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { properties } = useAdminStore();
  const record = properties.find((p) => p.id === id);

  if (!record) {
    return (
      <div className="rounded-2xl border border-[#E6E2D8] bg-white p-8 text-center">
        <p className="text-base font-semibold text-[#1F2421]">
          Data rumah tidak ditemukan.
        </p>
        <Link
          href="/admin/listings"
          className="mt-4 inline-flex h-11 items-center rounded-lg bg-[#2F5D50] px-4 text-sm font-semibold text-white"
        >
          Kembali ke Kelola Rumah
        </Link>
      </div>
    );
  }

  return <PropertyForm initialRecord={record} />;
}
