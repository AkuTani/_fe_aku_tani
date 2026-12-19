"use client";

import {
  CloudSun,
  Droplets,
  MapPin,
  SprayCan,
  Sprout,
  Wind,
} from "lucide-react";
import type { User, WeatherWindow } from "@/lib/api";
import type { KatalogTanaman } from "@/lib/katalog-tanaman";
import type { RegionName } from "@/lib/use-region";
import { buildActivityWindows } from "@/lib/iklim";
import { SiteNav } from "@/components/site-nav";
import { AppFooter } from "@/components/app-footer";
import { Weather24h } from "./weather-24h";
import { PlantingCalendar } from "./planting-calendar";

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

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const ACTIVITY_ICONS = {
  water: Droplets,
  fertilize: Sprout,
  spray: SprayCan,
} as const;

export function IklimScreen({
  user,
  region,
  regionLoading,
  weather,
  weatherLoading,
  weatherError,
  plants,
  catalogLoading,
  catalogFallback,
  onRetry,
  onLogout,
}: {
  user: User;
  region: RegionName | null;
  regionLoading: boolean;
  weather: WeatherWindow | null;
  weatherLoading: boolean;
  weatherError: boolean;
  plants: KatalogTanaman[];
  catalogLoading: boolean;
  catalogFallback: boolean;
  onRetry: () => void;
  onLogout: () => void;
}) {
  const province = titleCase(region?.province);
  const regency = titleCase(region?.regency);
  const district = titleCase(region?.district);
  const village = titleCase(region?.village);
  const current = weather?.current ?? null;
  const slots = weather?.slots ?? [];
  const localMonth = weather?.localMonth ?? new Date().getMonth() + 1;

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

  const apiStatus = weather
    ? weather.stale
      ? "API BMKG · SLOT TERDEKAT"
      : "API BMKG · 200 OK"
    : weatherLoading
      ? "API BMKG · MEMUAT"
      : weatherError
        ? "API BMKG · OFFLINE"
        : "API BMKG · MENUNGGU";

  const activityWindows = buildActivityWindows(slots);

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
              Iklim &amp;{" "}
              <em className="italic text-[#9A4A2C]">Kalender Tanam</em>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B6B6B] sm:text-[15px]">
              Prakiraan 24 jam dari BMKG untuk lokasi lahanmu, lengkap dengan
              jendela aktivitas lahan dan bulan tanam tiap komoditas.
            </p>
          </div>

          <div className="app-glass-pill flex flex-wrap items-center gap-2 rounded-full px-4 py-2.5 text-xs text-[#5E6660]">
            <MapPin
              aria-hidden="true"
              size={14}
              className="text-[#4B6B00]"
            />
            <span className="max-w-[240px] truncate font-semibold text-[#171717]">
              {regionTitle}
            </span>
            <span aria-hidden="true" className="text-[#C4C8C1]">
              ·
            </span>
            <span className="font-mono text-[10px] text-[#8A928B]">
              adm4: {user.adm4 || "—"}
            </span>
          </div>
        </div>

        <div
          data-app-reveal="section"
          className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-start"
        >
          <section className="app-card min-w-0 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-[25px] leading-tight font-medium tracking-[-0.01em] text-[#171717]">
                  Prakiraan 24 Jam
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#6B6B6B]">
                  {regionSubtitle}
                  {current?.location ? ` · ${current.location}` : ""}
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1.5 font-mono text-[9px] font-semibold tracking-[0.08em] uppercase ${
                  weather && !weather.stale
                    ? "border-[#DCEAC0] bg-[#F3F8E8] text-[#4B6B00]"
                    : weatherError && !weather
                      ? "border-[#F0E4C8] bg-[#FDF8EC] text-[#7A5B12]"
                      : "border-[#E7E8E0] bg-[#F7F7F2] text-[#8A928B]"
                }`}
              >
                {apiStatus}
              </span>
            </div>

            <div className="mt-5">
              {weatherError && !weather ? (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#F0E4C8] bg-[#FDF8EC] px-4 py-3 text-xs leading-relaxed text-[#7A5B12]"
                >
                  <span>Data cuaca BMKG belum bisa dimuat.</span>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D5A8] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#7A5B12] transition hover:bg-[#FBF1DA]"
                  >
                    Coba lagi
                  </button>
                </div>
              ) : weatherLoading && !weather ? (
                <div>
                  <div className="flex gap-1.5">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-7 w-20 animate-pulse rounded-full bg-[#F1F1F1]"
                      />
                    ))}
                  </div>
                  <div className="mt-4 h-[220px] animate-pulse rounded-[18px] bg-[#F1F1F1]" />
                </div>
              ) : weather ? (
                <Weather24h slots={weather.slots} stale={weather.stale} />
              ) : (
                <div className="rounded-[20px] border border-dashed border-[#DCEAC0] bg-[#F7F7F2] p-6 text-sm leading-relaxed text-[#6B6B6B]">
                  Prakiraan 24 jam belum tersedia untuk lokasi ini.
                </div>
              )}
            </div>
          </section>

          <div className="min-w-0 space-y-5">
            <section className="app-card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="app-eyebrow text-[#4B6B00]">Saat Ini</p>
                  {current ? (
                    <>
                      <p className="mt-3 font-serif text-[44px] leading-none font-medium tracking-[-0.04em] text-[#171717]">
                        {Math.round(current.temp)}
                        <span className="align-top text-lg font-medium text-[#4B6B00]">
                          °C
                        </span>
                      </p>
                      <p className="mt-2 text-sm font-medium text-[#2B2B2B]">
                        {capitalize(current.description)}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#8A928B]">
                        <MapPin aria-hidden="true" size={12} />
                        <span className="truncate">
                          {current.location || regionTitle}
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="mt-4 text-sm text-[#8A928B]">
                      {weatherLoading
                        ? "Memuat data BMKG..."
                        : "Data BMKG belum tersedia."}
                    </p>
                  )}
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3DC] text-[#4B6B00]">
                  <CloudSun aria-hidden="true" size={18} />
                </span>
              </div>

              {current ? (
                <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-[#E7E8E0] pt-3.5">
                  <div>
                    <dt className="flex items-center gap-1 text-[10px] text-[#8A928B]">
                      <Droplets aria-hidden="true" size={11} />
                      Lembap
                    </dt>
                    <dd className="mt-1 text-[13px] font-semibold text-[#2B2B2B]">
                      {Math.round(current.humidity)}%
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1 text-[10px] text-[#8A928B]">
                      <Wind aria-hidden="true" size={11} />
                      Angin
                    </dt>
                    <dd className="mt-1 text-[13px] font-semibold text-[#2B2B2B]">
                      {Math.round(current.wind)} km/j
                    </dd>
                  </div>
                </dl>
              ) : null}
            </section>

            <section className="app-card p-5 sm:p-6">
              <h2 className="font-serif text-[23px] leading-tight font-medium tracking-[-0.01em] text-[#171717]">
                Jendela Aktivitas Lahan
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#8A928B]">
                Estimasi awal dari prakiraan BMKG; sesuaikan dengan kondisi
                lahan.
              </p>

              {activityWindows.length === 0 ? (
                <p className="mt-4 text-xs leading-relaxed text-[#8A928B]">
                  Jendela aktivitas muncul setelah data prakiraan tersedia.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {activityWindows.map((window) => {
                    const Icon = ACTIVITY_ICONS[window.key];
                    const recommended = window.status === "recommended";
                    return (
                      <li
                        key={window.key}
                        className={`rounded-[18px] border p-3.5 ${
                          recommended
                            ? "border-[#DCEAC0] bg-[#F3F8E8]"
                            : "border-[#F0E4C8] bg-[#FDF8EC]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#171717]">
                            <Icon
                              aria-hidden="true"
                              size={14}
                              className={
                                recommended
                                  ? "text-[#4B6B00]"
                                  : "text-[#8A5B00]"
                              }
                            />
                            {window.label}
                          </span>
                          <span
                            className={`font-mono text-[10px] font-semibold ${
                              recommended
                                ? "text-[#4B6B00]"
                                : "text-[#8A5B00]"
                            }`}
                          >
                            {window.time}
                          </span>
                        </div>
                        <p
                          className={`mt-1.5 text-[11px] leading-relaxed ${
                            recommended ? "text-[#5B6B3A]" : "text-[#7A5B12]"
                          }`}
                        >
                          {window.note}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </div>

        <div data-app-reveal="section" className="mt-6">
          <PlantingCalendar
            plants={plants}
            loading={catalogLoading}
            fallback={catalogFallback}
            localMonth={localMonth}
            onRetry={onRetry}
          />
        </div>
      </div>

      <AppFooter label="© 2026 AkuTani · Dashboard Iklim & Komoditas" />
    </main>
  );
}
