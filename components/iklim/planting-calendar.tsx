"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, Check } from "lucide-react";
import {
  getPlantForecast,
  type PlantForecast,
} from "@/lib/api";
import type { KatalogTanaman } from "@/lib/katalog-tanaman";
import { MONTH_SHORT, parseSuitableMonths } from "@/lib/iklim";
import { PlantPhoto } from "@/components/plant-photo";

type ForecastState = {
  id: number;
  data: PlantForecast | null;
  error: string;
};

function formatForecastDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

function statusMeta(status: "suitable" | "not_suitable" | "unknown") {
  if (status === "suitable") {
    return { label: "Cocok", badge: "bg-[#E8F3D6] text-[#4B6B00]" };
  }
  if (status === "not_suitable") {
    return { label: "Kurang cocok", badge: "bg-[#FBE9E7] text-[#B3261E]" };
  }
  return { label: "Belum tersedia", badge: "bg-[#F1F1EF] text-[#6B6B6B]" };
}

export function PlantingCalendar({
  plants,
  loading,
  fallback,
  localMonth,
  onRetry,
}: {
  plants: KatalogTanaman[];
  loading: boolean;
  fallback: boolean;
  localMonth: number;
  onRetry: () => void;
}) {
  const [selectedSlug, setSelectedSlug] = useState("");
  const [forecastState, setForecastState] = useState<ForecastState | null>(
    null,
  );
  const gridRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const recommendations = useMemo(
    () =>
      [...plants]
        .sort((left, right) => (right.score ?? -1) - (left.score ?? -1))
        .slice(0, 4),
    [plants],
  );

  const selectedPlant =
    plants.find((plant) => plant.slug === selectedSlug) ??
    recommendations[0] ??
    plants[0] ??
    null;

  const rows = useMemo(() => {
    const list = [...recommendations];
    if (
      selectedPlant &&
      !list.some((plant) => plant.slug === selectedPlant.slug)
    ) {
      list.push(selectedPlant);
    }
    return list;
  }, [recommendations, selectedPlant]);

  const rowsKey = rows.map((plant) => plant.slug).join("|");
  const plantId = selectedPlant?.id ?? null;

  useEffect(() => {
    if (plantId === null) return;
    let alive = true;
    getPlantForecast(plantId, 3)
      .then((data) => {
        if (alive) setForecastState({ id: plantId, data, error: "" });
      })
      .catch(() => {
        if (alive) {
          setForecastState({
            id: plantId,
            data: null,
            error: "Prakiraan 3 hari belum tersedia.",
          });
        }
      });
    return () => {
      alive = false;
    };
  }, [plantId]);

  useEffect(() => {
    const root = gridRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cells = root.querySelectorAll<HTMLElement>(".cal-cell");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cells,
        { opacity: 0, scale: 0.85 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          stagger: 0.012,
          ease: "power2.out",
        },
      );
    }, root);
    return () => {
      ctx.revert();
    };
  }, [rowsKey]);

  useEffect(() => {
    const element = detailRef.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      element,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.35,
        ease: "power2.out",
        clearProps: "transform",
      },
    );
    return () => {
      tween.kill();
    };
  }, [selectedPlant?.slug]);

  if (loading && plants.length === 0) {
    return (
      <div className="app-card p-5 sm:p-6">
        <div className="h-5 w-48 animate-pulse rounded-full bg-[#E7E8E0]" />
        <div className="mt-4 space-y-2.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-11 animate-pulse rounded-[16px] bg-[#F1F1F1]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (plants.length === 0) {
    return (
      <div className="app-card border-dashed border-[#DCEAC0] p-6 text-sm leading-relaxed text-[#6B6B6B]">
        Katalog tanaman belum tersedia untuk menyusun kalender tanam.
        <button
          type="button"
          onClick={onRetry}
          className="ml-2 font-semibold text-[#4B6B00] hover:underline"
        >
          Muat ulang
        </button>
      </div>
    );
  }

  const selectedMonths = selectedPlant
    ? parseSuitableMonths(selectedPlant.profile.suitable_months)
    : [];
  const hasMonthData = selectedMonths.length > 0;
  const inSeason = selectedMonths.includes(localMonth);
  const forecastReady = plantId !== null && forecastState?.id === plantId;

  return (
    <div className="space-y-5">
      <div className="app-card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-[25px] leading-tight font-medium tracking-[-0.01em] text-[#171717]">
              Kalender Tanam 12 Bulan
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#6B6B6B]">
              Baris menunjukkan tanaman, kolom menunjukkan bulan. Bulan ini
              ditandai cincin lime, sedangkan bulan yang disarankan ditandai
              hijau.
            </p>
          </div>
          {fallback ? (
            <span className="rounded-full border border-[#F0E4C8] bg-[#FDF8EC] px-3 py-1.5 text-[10px] font-semibold text-[#7A5B12]">
              Data contoh
            </span>
          ) : null}
        </div>

        <div className="mt-5 overflow-x-auto pb-2">
          <div ref={gridRef} className="min-w-[700px]">
            <div className="grid grid-cols-[minmax(170px,1.2fr)_repeat(12,minmax(0,1fr))] items-center gap-1.5 px-1.5">
              <span className="app-eyebrow text-[#8A928B]">Tanaman</span>
              {MONTH_SHORT.map((label, index) => {
                const current = index + 1 === localMonth;
                return (
                  <span
                    key={label}
                    className={`rounded-full py-1 text-center font-mono text-[9px] font-semibold uppercase ${
                      current
                        ? "bg-[#0A0A0A] text-white"
                        : "text-[#8A928B]"
                    }`}
                  >
                    {label}
                  </span>
                );
              })}
            </div>

            <div className="mt-2 space-y-1.5">
              {rows.map((plant) => {
                const active = selectedPlant?.slug === plant.slug;
                const months = parseSuitableMonths(
                  plant.profile.suitable_months,
                );
                const hasData = months.length > 0;

                return (
                  <button
                    key={plant.slug}
                    type="button"
                    onClick={() => setSelectedSlug(plant.slug)}
                    aria-pressed={active}
                    aria-label={`Pilih tanaman ${plant.name}`}
                    className={`grid w-full grid-cols-[minmax(170px,1.2fr)_repeat(12,minmax(0,1fr))] items-center gap-1.5 rounded-[16px] p-1.5 text-left transition ${
                      active
                        ? "bg-[#F3F8E8]"
                        : "hover:bg-[#F7F7F2]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5 pl-1">
                      <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[#EBF4D3]">
                        <PlantPhoto
                          src={plant.image}
                          alt={`Foto ${plant.name}`}
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-serif text-[15px] leading-tight font-medium text-[#171717]">
                          {plant.name}
                        </span>
                        <span className="block text-[10px] text-[#8A928B]">
                          {plant.score === null
                            ? "Data terbatas"
                            : `${plant.score}% cocok`}
                        </span>
                      </span>
                    </span>

                    {MONTH_SHORT.map((label, index) => {
                      const month = index + 1;
                      const current = month === localMonth;
                      const on = months.includes(month);
                      return (
                        <span
                          key={label}
                          className={`cal-cell flex h-8 items-center justify-center rounded-[10px] border ${
                            !hasData
                              ? "border-dashed border-[#E7E8E0] bg-transparent"
                              : on
                                ? "border-[#DCEAC0] bg-[#E7F2D4] text-[#4B6B00]"
                                : "border-[#E7E8E0] bg-[#F7F7F2] text-[#C4C8C1]"
                          } ${current ? "ring-2 ring-[#8BD267]/60" : ""}`}
                        >
                          {hasData ? (
                            on ? (
                              <Check aria-hidden="true" size={11} />
                            ) : (
                              <span className="h-1 w-1 rounded-full bg-current" />
                            )
                          ) : null}
                        </span>
                      );
                    })}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {selectedPlant ? (
        <div ref={detailRef} className="app-card p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#EBF4D3]">
                    <PlantPhoto
                      src={selectedPlant.image}
                      alt={`Foto ${selectedPlant.name}`}
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="app-eyebrow text-[#4B6B00]">
                      Detail tanaman
                    </p>
                    <h3 className="mt-1 font-serif text-[24px] leading-tight font-medium tracking-[-0.01em] text-[#171717]">
                      {selectedPlant.name}
                    </h3>
                    {selectedPlant.scientificName ? (
                      <p className="truncate text-[12px] italic text-[#7C9C3C]">
                        {selectedPlant.scientificName}
                      </p>
                    ) : null}
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                    !hasMonthData
                      ? "bg-[#F1F1EF] text-[#6B6B6B]"
                      : inSeason
                        ? "bg-[#E7F2D4] text-[#4B6B00]"
                        : "bg-[#FDF3DE] text-[#8A5B00]"
                  }`}
                >
                  {!hasMonthData
                    ? "Data bulan tanam belum tersedia"
                    : inSeason
                      ? "Bulan ini termasuk musim tanam"
                      : "Bukan bulan tanam utama"}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-[16px] border border-[#E7E8E0] bg-[#F7F7F2] px-3.5 py-3">
                  <dt className="text-[10px] text-[#8A928B]">Bulan tanam</dt>
                  <dd className="mt-1 text-[12.5px] font-semibold text-[#2B2B2B]">
                    {selectedPlant.months}
                  </dd>
                </div>
                <div className="rounded-[16px] border border-[#E7E8E0] bg-[#F7F7F2] px-3.5 py-3">
                  <dt className="text-[10px] text-[#8A928B]">Suhu optimal</dt>
                  <dd className="mt-1 text-[12.5px] font-semibold text-[#2B2B2B]">
                    {selectedPlant.temp}
                  </dd>
                </div>
                <div className="rounded-[16px] border border-[#E7E8E0] bg-[#F7F7F2] px-3.5 py-3">
                  <dt className="text-[10px] text-[#8A928B]">Cahaya</dt>
                  <dd className="mt-1 text-[12.5px] font-semibold text-[#2B2B2B]">
                    {selectedPlant.light}
                  </dd>
                </div>
                <div className="rounded-[16px] border border-[#E7E8E0] bg-[#F7F7F2] px-3.5 py-3">
                  <dt className="text-[10px] text-[#8A928B]">
                    Toleransi hujan
                  </dt>
                  <dd className="mt-1 text-[12.5px] font-semibold text-[#2B2B2B]">
                    {selectedPlant.rain}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-[20px] border border-[#E7E8E0] bg-[#F7F7F2] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="app-eyebrow text-[#4B6B00]">
                  Prakiraan 3 hari
                </p>
                <span className="font-mono text-[9px] text-[#8A928B]">
                  {selectedPlant.slug}
                </span>
              </div>

              {plantId === null ? (
                <p className="mt-3 text-xs leading-relaxed text-[#8A928B]">
                  Prakiraan 3 hari tersedia untuk tanaman dari katalog server.
                </p>
              ) : !forecastReady ? (
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-[86px] animate-pulse rounded-[16px] bg-[#EDEFE6]"
                    />
                  ))}
                </div>
              ) : forecastState.error ? (
                <p className="mt-3 text-xs leading-relaxed text-[#8A928B]">
                  {forecastState.error}
                </p>
              ) : forecastState.data ? (
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {forecastState.data.days.map((day) => {
                    const meta = statusMeta(day.status);
                    return (
                      <div
                        key={day.date}
                        className="rounded-[16px] border border-[#E7E8E0] bg-white p-3.5"
                      >
                        <p className="text-[11px] font-semibold text-[#171717]">
                          {formatForecastDate(day.date)}
                        </p>
                        <span
                          className={`mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                        <p className="mt-1.5 text-[10px] text-[#8A928B]">
                          {day.window.slots} slot prakiraan
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <div className="mt-4">
                <Link
                  href={`/tanaman/${selectedPlant.slug}`}
                  className="focus-ring inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4B6B00] transition hover:gap-2.5 hover:text-[#3F7D26]"
                >
                  Lihat detail tanaman
                  <ArrowRight aria-hidden="true" size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
