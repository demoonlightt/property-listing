"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { RadiusMapInnerProps } from "@/components/property/RadiusMapInner";

const DynamicRadiusMapInner = dynamic(
  () =>
    import("@/components/property/RadiusMapInner").then(
      (mod) => mod.RadiusMapInner
    ),
  {
    ssr: false,
    loading: () => (
      <Skeleton className="h-[360px] w-full rounded-xl border border-[#E6E2D8] bg-[#EFECE6]" />
    ),
  }
);

export function RadiusMap(props: RadiusMapInnerProps) {
  return <DynamicRadiusMapInner {...props} />;
}
