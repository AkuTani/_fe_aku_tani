"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import {
  ArrowRight,
  CloudRain,
  CloudSun,
  Droplets,
  MapPin,
  Sprout,
  Wind,
} from "lucide-react";
import type { WeatherNow } from "@/lib/api";
import type { KatalogTanaman } from "@/lib/katalog-tanaman";
import type { RegionName } from "@/lib/use-region";
import { AppStage } from "@/components/app-3d/stage";
import { PlantPhoto } from "@/components/plant-photo";
import { ForecastStageOverlay } from "./forecast-stage-overlay";
import {
  StepTree,
  useSimulationStep,
  type SimulationStep,
} from "./step-tree";

const STEPS: SimulationStep[] = [
  {
    title: "Ingin menanam, tapi tidak tahu mau tanam apa?",
    summary: "Mulai dari kondisi lahan hari ini.",
    description:
      "Jangan menebak dari tren pasar. Mulai dari kondisi iklim lahanmu, lalu lihat komoditas yang paling selaras dengan musim saat ini.",
  },
  {
    title: "Cek AkuTani Forecast",
    summary: "Baca cuaca BMKG di lokasi kamu.",
    description:
      "AkuTani membaca suhu, kelembapan, angin, dan curah hujan dari BMKG berdasarkan kode wilayah ADM4 desa kamu.",
  },
  {
    title: "Cek tanaman yang sudah ada",
    summary: "Bandingkan dengan katalog tanaman.",
    description:
      "Setiap tanaman punya kebutuhan suhu, cahaya, air, dan bulan tanam sendiri. Bandingkan profilnya dengan kondisi lahanmu.",
  },
  {
    title: "Jika belum ada, tambahkan",
    summary: "Tambah tanaman baru lewat katalog.",
    description:
      "Belum menemukan komoditas yang kamu cari? Cari nama tanaman di katalog dan tambahkan profilnya ke AkuTani.",
  },
  {
    title: "Sesuai dengan lokasi kamu saat ini",
    summary: "Lihat rekomendasi sesuai ADM4.",
    description:
      "Hasil akhirnya adalah rekomendasi yang dihitung dari lokasi dan prakiraan cuaca terkini, bukan rata-rata wilayah lain.",
  },
];

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatRain(value: number | null) {
  if (value === null) return "—";
  return `${Number.isInteger(value) ? value : value.toFixed(1)} mm`;
}

function MetricBox({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-[16px] border border-[#E7E8E0] bg-[#F7F7F2] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] text-[#6B746D]">{label}</span>
        <span className="text-[#4B6B00]">{icon}</span>
      </div>
      <p className="mt-2.5 text-[20px] leading-none font-medium tracking-[-0.03em] text-[#171717]">
        {value}
      </p>
    </div>
  );
}

export function ForecastSimulation({
  user,
  region,
  regionTitle,
  regionSubtitle,
  current,
  weatherLoading,
  weatherError,
  plants,
  catalogLoading,
  catalogFallback,
  onRetry,
}: {
  user: { adm4: string | null };
  region: RegionName | null;
  regionTitle: string;
  regionSubtitle: string;
  current: WeatherNow | null;
  weatherLoading: boolean;
  weatherError: boolean;
  plants: KatalogTanaman[];
  catalogLoading: boolean;
  catalogFallback: boolean;
  onRetry: () => void;
}) {
  const { step, playing, selectStep, togglePlay } = useSimulationStep(
    STEPS.length,
    4200,
  );
  const detailRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const recommendations = useMemo(
    () =>
      [...plants]
        .sort((left, right) => (right.score ?? -1) - (left.score ?? -1))
        .slice(0, 3),
    [plants],
  );
  const topPlant = recommendations[0];

  const atmosphere = useMemo(
    () => ({
      description: current?.description ?? null,
      wind: current?.wind ?? null,
      rain: current?.rain ?? null,
      cloudCover: current?.cloudCover ?? null,
      temp: current?.temp ?? null,
    }),
    [current],
  );

  const plotLines = useMemo(
    () => [regionTitle, regionSubtitle, user.adm4 || "—"],
    [regionTitle, regionSubtitle, user.adm4],
  );

  useEffect(() => {
    const targets = [overlayRef.current, detailRef.current].filter(
      Boolean,
    ) as HTMLElement[];
    if (targets.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      targets,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: "power3.out",
        clearProps: "transform",
      },
    );
    return () => {
      tween.kill();
    };
  }, [step]);

  const overlayText =
    step === 0
      ? regionTitle
      : step === 1
        ? current
          ? `${Math.round(current.temp)}°C · ${capitalize(current.description)}`
          : weatherLoading
            ? "Memuat data BMKG..."
            : "Data BMKG belum tersedia"
        : step === 2
          ? `${plants.length} tanaman di katalog`
          : step === 3
            ? "Katalog tanaman"
            : `adm4: ${user.adm4 || "—"}`;

  const overlayIcon =
    step === 1 ? (
      <CloudSun aria-hidden="true" size={13} className="text-[#4B6B00]" />
    ) : step === 2 || step === 3 ? (
      <Sprout aria-hidden="true" size={13} className="text-[#4B6B00]" />
    ) : (
      <MapPin aria-hidden="true" size={13} className="text-[#4B6B00]" />
    );

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start">
      <div className="order-2 lg:order-1">
        <StepTree
          steps={STEPS}
          step={step}
          playing={playing}
          onSelect={selectStep}
          onTogglePlay={togglePlay}
        />
      </div>

      <div className="order-1 space-y-5 lg:order-2">
        <div className="relative overflow-hidden rounded-[26px] border border-[#E7E8E0] bg-[#E6EDE3] shadow-[0_14px_34px_rgba(31,42,36,0.08)]">
          <AppStage
            variant="plot"
            atmosphere={atmosphere}
            plotLines={plotLines}
            className="h-[260px] sm:h-[320px] lg:h-[340px]"
          />
          <ForecastStageOverlay
            step={step}
            current={current}
            regionTitle={regionTitle}
            adm4={user.adm4}
            plants={recommendations}
          />
          <div
            ref={overlayRef}
            className="pointer-events-none absolute top-4 left-4 z-20"
          >
            <span className="app-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-[#2B2B2B]">
              {overlayIcon}
              {overlayText}
            </span>
          </div>
        </div>

        <div ref={detailRef} className="app-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="app-eyebrow text-[#4B6B00]">
                Langkah {String(step + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-2 font-serif text-[24px] leading-tight font-medium tracking-[-0.01em] text-[#171717]">
                {STEPS[step].title}
              </h2>
            </div>
            <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3DC] text-[#4B6B00] sm:flex">
              {step === 0 ? (
                <Sprout aria-hidden="true" size={17} />
              ) : step === 1 ? (
                <CloudSun aria-hidden="true" size={17} />
              ) : (
                <MapPin aria-hidden="true" size={17} />
              )}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#5E5E5E]">
            {STEPS[step].description}
          </p>

          <div className="mt-4">
            {step === 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-3">
                {[
                  { label: "Data BMKG", value: "Suhu, hujan, angin" },
                  { label: "Katalog", value: "Profil agronomis" },
                  { label: "Lokasi", value: "Kode wilayah ADM4" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[16px] border border-[#E7E8E0] bg-[#F7F7F2] px-3.5 py-3"
                  >
                    <p className="app-eyebrow text-[#8A928B]">{item.label}</p>
                    <p className="mt-1 text-[12.5px] font-semibold text-[#2B2B2B]">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {step === 1 ? (
              weatherError && !current ? (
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
              ) : weatherLoading && !current ? (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-[86px] animate-pulse rounded-[16px] bg-[#F1F1F1]"
                    />
                  ))}
                </div>
              ) : current ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#2B2B2B]">
                      <MapPin
                        aria-hidden="true"
                        size={13}
                        className="shrink-0 text-[#4B6B00]"
                      />
                      <span className="truncate">
                        {current.location || regionTitle}
                      </span>
                    </p>
                    <span className="app-eyebrow text-[#4B6B00]">
                      BMKG real-time
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <MetricBox
                      label="Suhu"
                      value={`${Math.round(current.temp)}°C`}
                      icon={<CloudSun aria-hidden="true" size={14} />}
                    />
                    <MetricBox
                      label="Kelembapan"
                      value={`${Math.round(current.humidity)}%`}
                      icon={<Droplets aria-hidden="true" size={14} />}
                    />
                    <MetricBox
                      label="Angin"
                      value={`${Math.round(current.wind)} km/j`}
                      icon={<Wind aria-hidden="true" size={14} />}
                    />
                    <MetricBox
                      label="Curah hujan"
                      value={formatRain(current.rain)}
                      icon={<CloudRain aria-hidden="true" size={14} />}
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-[#8A928B]">
                    {capitalize(current.description)}
                    {current.cloudCover !== null
                      ? ` · Tutupan awan ${Math.round(current.cloudCover)}%`
                      : ""}
                    {region ? ` · ${regionTitle}` : ""}
                  </p>
                </>
              ) : (
                <p className="text-sm leading-relaxed text-[#6B6B6B]">
                  Data cuaca BMKG belum tersedia untuk lokasi ini.
                </p>
              )
            ) : null}

            {step === 2 ? (
              catalogLoading && plants.length === 0 ? (
                <div className="space-y-2.5">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-[68px] animate-pulse rounded-[18px] bg-[#F1F1F1]"
                    />
                  ))}
                </div>
              ) : recommendations.length > 0 ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#6B6B6B]">
                      {plants.length} tanaman tersedia di katalog
                    </p>
                    {catalogFallback ? (
                      <span className="rounded-full border border-[#F0E4C8] bg-[#FDF8EC] px-2.5 py-1 text-[10px] font-semibold text-[#7A5B12]">
                        Data contoh
                      </span>
                    ) : null}
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {recommendations.map((plant, index) => (
                      <li key={plant.id ?? plant.slug}>
                        <Link
                          href={`/tanaman/${plant.slug}`}
                          className="focus-ring group flex items-center gap-3 rounded-[18px] border border-[#E7E8E0] bg-[#F7F7F2] p-2.5 transition hover:border-[#CFE3AE] hover:bg-[#FAFAF8]"
                        >
                          <span className="font-mono text-[10px] text-[#8A928B]">
                            #{index + 1}
                          </span>
                          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#EBF4D3]">
                            <PlantPhoto
                              src={plant.image}
                              alt={`Foto ${plant.name}`}
                              className="h-full w-full object-cover"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-serif text-[17px] leading-tight font-medium text-[#171717]">
                              {plant.name}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-[#8A928B]">
                              {plant.temp} · {plant.light}
                            </span>
                          </span>
                          <span className="shrink-0 rounded-full bg-[#E7F2D4] px-2.5 py-1 text-[10px] font-semibold text-[#4B6B00]">
                            {plant.score === null
                              ? "Data terbatas"
                              : `${plant.score}% cocok`}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <div className="rounded-[18px] border border-dashed border-[#DCEAC0] bg-[#F7F7F2] p-5 text-sm leading-relaxed text-[#6B6B6B]">
                  Belum ada tanaman yang bisa ditampilkan. Coba muat ulang
                  katalog.
                  <button
                    type="button"
                    onClick={onRetry}
                    className="ml-2 font-semibold text-[#4B6B00] hover:underline"
                  >
                    Muat ulang
                  </button>
                </div>
              )
            ) : null}

            {step === 3 ? (
              <div className="rounded-[20px] border border-dashed border-[#DCEAC0] bg-[#F7F7F2] p-5">
                <p className="text-sm leading-relaxed text-[#5E5E5E]">
                  Belum menemukan tanaman yang cocok? Cari nama tanaman lain
                  dan tambahkan profilnya ke katalog AkuTani.
                </p>
                <Link href="/tanaman" className="app-btn-primary mt-4">
                  Buka katalog tanaman
                  <ArrowRight aria-hidden="true" size={14} />
                </Link>
              </div>
            ) : null}

            {step === 4 ? (
              <>
                <div className="rounded-[20px] border border-[#E7E8E0] bg-[#F7F7F2] p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3DC] text-[#4B6B00]">
                      <MapPin aria-hidden="true" size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-serif text-[20px] leading-snug font-medium tracking-[-0.01em] text-[#171717]">
                        {regionTitle}
                      </p>
                      <p className="mt-1 text-xs text-[#6B6B6B]">
                        {regionSubtitle}
                      </p>
                      <p className="mt-2 font-mono text-[10px] text-[#8A928B]">
                        adm4: {user.adm4 || "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {topPlant ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#DCEAC0] bg-[#F3F8E8] p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#EBF4D3]">
                        <PlantPhoto
                          src={topPlant.image}
                          alt={`Foto ${topPlant.name}`}
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="app-eyebrow text-[#4B6B00]">
                          Kecocokan tertinggi
                        </p>
                        <p className="mt-0.5 truncate font-serif text-[18px] font-medium text-[#171717]">
                          {topPlant.name}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#E7F2D4] px-3 py-1 text-[11px] font-semibold text-[#4B6B00]">
                      {topPlant.score === null
                        ? "Data terbatas"
                        : `${topPlant.score}% cocok`}
                    </span>
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link href="/home" className="app-btn-primary">
                    Lihat rekomendasi lengkap
                    <ArrowRight aria-hidden="true" size={14} />
                  </Link>
                  <Link href="/tanaman" className="app-btn-secondary">
                    Jelajahi katalog
                  </Link>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
