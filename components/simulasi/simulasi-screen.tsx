"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FlaskConical, ScanLine, Sprout } from "lucide-react";
import type { User, WeatherNow } from "@/lib/api";
import type { KatalogTanaman } from "@/lib/katalog-tanaman";
import type { RegionName } from "@/lib/use-region";
import { SiteNav } from "@/components/site-nav";
import { AppFooter } from "@/components/app-footer";
import { ForecastSimulation } from "./forecast-simulation";
import { HamaSimulation } from "./hama-simulation";

function titleCase(value: string | null | undefined) {
  if (!value) return "";

  return value
    .toLowerCase()
    .split(" ")
    .map((word) => {
      if (!word) return word;
      if (word.length <= 3) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export type SimulasiScreenProps = {
  user: User;
  region: RegionName | null;
  regionLoading: boolean;
  current: WeatherNow | null;
  weatherLoading: boolean;
  weatherError: boolean;
  plants: KatalogTanaman[];
  catalogLoading: boolean;
  catalogFallback: boolean;
  onRetry: () => void;
  onLogout: () => void;
};

export function SimulasiScreen({
  user,
  region,
  regionLoading,
  current,
  weatherLoading,
  weatherError,
  plants,
  catalogLoading,
  catalogFallback,
  onRetry,
  onLogout,
}: SimulasiScreenProps) {
  const [tab, setTab] = useState<"forecast" | "hama">("forecast");
  const panelRef = useRef<HTMLDivElement>(null);

  const province = titleCase(region?.province);
  const regency = titleCase(region?.regency);
  const district = titleCase(region?.district);
  const village = titleCase(region?.village);

  const regionTitle =
    village || district
      ? [
          village ? `Desa ${village}` : null,
          district ? `Kec. ${district}` : null,
        ]
          .filter(Boolean)
          .join(", ")
      : regionLoading
        ? "Memuat wilayah..."
        : current?.location || "Lokasi lahanmu";

  const regionSubtitle =
    [regency, province].filter(Boolean).join(", ") ||
    (user.adm4 ? `Kode wilayah ${user.adm4}` : "Wilayah belum terpetakan");

  useEffect(() => {
    const element = panelRef.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      element,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: "power3.out",
        clearProps: "transform",
      },
    );
    return () => {
      tween.kill();
    };
  }, [tab]);

  return (
    <main className="app-canvas flex min-h-screen flex-col text-[#171717]">
      <SiteNav user={user} onLogout={onLogout} />

      <div className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div
          data-app-reveal="hero"
          className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <h1 className="font-serif text-[clamp(2.1rem,4vw,2.9rem)] leading-[1.03] font-medium tracking-[-0.02em] text-[#171717]">
              Simulasi <em className="italic text-[#9A4A2C]">Langkah</em>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B6B6B] sm:text-[15px]">
              Ikuti panduan interaktif untuk memilih tanaman dari data iklim
              lahanmu atau melihat cara kerja pemindaian hama YOLO sebelum
              mencobanya sendiri.
            </p>
          </div>

          <div className="app-card p-1.5">
            <div
              role="tablist"
              aria-label="Pilih simulasi"
              className="flex flex-wrap gap-1"
            >
              <button
                id="simulasi-tab-forecast"
                type="button"
                role="tab"
                aria-selected={tab === "forecast"}
                aria-controls="simulasi-panel"
                onClick={() => setTab("forecast")}
                className={`focus-ring app-nav-link inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  tab === "forecast" ? "app-nav-link-active" : ""
                }`}
              >
                <Sprout aria-hidden="true" size={14} />
                AkuTani Forecast
              </button>
              <button
                id="simulasi-tab-hama"
                type="button"
                role="tab"
                aria-selected={tab === "hama"}
                aria-controls="simulasi-panel"
                onClick={() => setTab("hama")}
                className={`focus-ring app-nav-link inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  tab === "hama" ? "app-nav-link-active" : ""
                }`}
              >
                <ScanLine aria-hidden="true" size={14} />
                AkuTani Scan Hama (YOLO)
              </button>
            </div>
          </div>
        </div>

        <div
          ref={panelRef}
          id="simulasi-panel"
          role="tabpanel"
          aria-labelledby={
            tab === "forecast"
              ? "simulasi-tab-forecast"
              : "simulasi-tab-hama"
          }
          className="mt-6"
        >
          {tab === "forecast" ? (
            <ForecastSimulation
              user={user}
              region={region}
              regionTitle={regionTitle}
              regionSubtitle={regionSubtitle}
              current={current}
              weatherLoading={weatherLoading}
              weatherError={weatherError}
              plants={plants}
              catalogLoading={catalogLoading}
              catalogFallback={catalogFallback}
              onRetry={onRetry}
            />
          ) : (
            <HamaSimulation />
          )}
        </div>

        <div className="mt-6 flex items-center gap-2 text-[11px] text-[#8A928B]">
          <FlaskConical aria-hidden="true" size={13} />
          <span>
            Simulasi memakai data BMKG dan katalog yang sama dengan dashboard.
          </span>
        </div>
      </div>

      <AppFooter label="© 2026 AkuTani · Dashboard Iklim & Komoditas" />
    </main>
  );
}
