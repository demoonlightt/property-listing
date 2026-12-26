"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatRupiahShort } from "@/lib/format";
import type { PublicProperty } from "@/schemas/property.schema";

export interface RadiusMapInnerProps {
  properties: PublicProperty[];
  selectedPropertyId?: string | null;
  onSelectProperty?: (property: PublicProperty) => void;
  singleUnit?: boolean;
  heightClassName?: string;
}

/**
 * Komponen internal Leaflet (client-only).
 * Hanya menggambar lingkaran radius area umum (±500m), BUKAN pin alamat rumah persis.
 */
export function RadiusMapInner({
  properties,
  selectedPropertyId,
  onSelectProperty,
  singleUnit = false,
  heightClassName = "h-[460px]",
}: RadiusMapInnerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const defaultCenter: [number, number] =
      properties.length > 0
        ? [properties[0].areaCenterLat, properties[0].areaCenterLng]
        : [-6.2832, 106.7115];

    const map = L.map(containerRef.current, {
      center: defaultCenter,
      zoom: singleUnit ? 14 : 12,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 16,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, [singleUnit]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    if (properties.length === 0) return;

    const bounds = L.latLngBounds([]);

    properties.forEach((property) => {
      const isSelected = property.id === selectedPropertyId;
      const isSold = property.publicStatus === "SOLD";
      const color = isSold ? "#6B726D" : isSelected ? "#C47A4B" : "#2F5D50";

      const circle = L.circle(
        [property.areaCenterLat, property.areaCenterLng],
        {
          radius: property.areaRadiusMeters || 500,
          color,
          weight: isSelected ? 3 : 2,
          opacity: 0.9,
          fillColor: color,
          fillOpacity: isSelected ? 0.28 : 0.16,
        }
      );

      circle.bindPopup(
        `<div style="font-family: 'Plus Jakarta Sans', sans-serif; min-width: 170px;">
          <div style="font-size: 11px; color: #5C635E; font-weight: 600;">${property.district} · Area Umum</div>
          <div style="font-size: 14px; font-weight: 700; color: #1F2421; margin-top: 2px;">${
            isSold ? "Terjual" : formatRupiahShort(property.price)
          }</div>
          <div style="font-size: 12px; color: #5C635E; margin-top: 4px; line-height: 1.35;">${property.title}</div>
          <a href="/rumah/${property.slug}" style="display:inline-block; margin-top: 8px; font-size: 12px; font-weight: 600; color: #2F5D50; text-decoration: none;">Lihat detail →</a>
        </div>`
      );

      if (onSelectProperty) {
        circle.on("click", () => onSelectProperty(property));
      }

      circle.addTo(layerGroup);
      bounds.extend(circle.getBounds());
    });

    if (singleUnit) {
      map.setView(
        [properties[0].areaCenterLat, properties[0].areaCenterLng],
        14,
        { animate: true }
      );
    } else if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    }
  }, [properties, selectedPropertyId, onSelectProperty, singleUnit]);

  return (
    <div
      ref={containerRef}
      className={`w-full rounded-xl border border-[#E6E2D8] bg-[#EFECE6] ${heightClassName}`}
      aria-label="Peta radius area umum"
    />
  );
}
