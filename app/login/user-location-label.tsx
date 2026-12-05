"use client";

import { useUserLocation } from "@/lib/user.location";
import { useEffect } from "react";

export default function UserLocationLabel() {
  const { location, error, loading, getLocation } = useUserLocation();

  useEffect(() => {
    getLocation();
  }, [getLocation]);

  const label = loading
    ? "Mendeteksi lokasi..."
    : location
      ? `LangT ${location.latitude.toFixed(2)} | LongT ${location.longitude.toFixed(2)}`
      : error || "Lokasi lahan";

  return (
    <span className="flex items-center gap-1 font-mono text-[11px] tracking-[0.08em] text-white/40">
      {label}
    </span>
  );
}
