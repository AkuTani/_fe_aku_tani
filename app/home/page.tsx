"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Cloud,
  CloudRain,
  CloudSun,
  Droplets,
  Gauge,
  Leaf,
  MapPin,
  RefreshCw,
  Sun,
  Wind,
} from "lucide-react";
import { getWeatherNow, type WeatherNow } from "@/lib/api";
import { useSession, logoutSession } from "@/lib/use-session";
import { useRegionName } from "@/lib/use-region";
import { usePlantCatalog } from "@/lib/use-plant-catalog";
import { type KatalogTanaman } from "@/lib/katalog-tanaman";
import { SiteNav } from "@/components/site-nav";
import { HomeAssistant } from "@/components/home-assistant";
import { PageLoader } from "@/components/page-loader";
import { AppFooter } from "@/components/app-footer";
import { PlantPhoto } from "@/components/plant-photo";
import { AppStage } from "@/components/app-3d/stage";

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

function WeatherGlyph({
  description,
  className,
}: {
  description: string;
  className?: string;
}) {
  const text = description.toLowerCase();

  if (text.includes("hujan") || text.includes("petir")) {
    return <CloudRain aria-hidden="true" className={className} />;
  }
  if (text.includes("kabut") || text.includes("mendung")) {
    return <Cloud aria-hidden="true" className={className} />;
  }
  if (text.includes("berawan")) {
    return <CloudSun aria-hidden="true" className={className} />;
  }
  if (text.includes("cerah")) {
    return <Sun aria-hidden="true" className={className} />;
  }
  return <CloudSun aria-hidden="true" className={className} />;
}

function formatRain(value: number | null) {
  if (value === null) return "—";
  return `${Number.isInteger(value) ? value : value.toFixed(1)} mm`;
}

function formatPressure(value: number | null) {
  return value === null ? "— hPa" : `${Math.round(value)} hPa`;
}

export default function Home() {
  const router = useRouter();
  const { user, loading: userLoading, status: sessionStatus } = useSession();
  const { region, loading: regionLoading } = useRegionName(user);

  const [weather, setWeather] = useState<WeatherNow | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(false);
  const [weatherKey, setWeatherKey] = useState(0);

  const adm4 = user?.adm4;

  useEffect(() => {
    if (!adm4) return;

    const targetAdm4 = adm4;
    let alive = true;

    async function loadWeather() {
      setWeatherLoading(true);
      setWeatherError(false);

      try {
        const next = await getWeatherNow(targetAdm4);
        if (alive) {
          setWeather(next);
        }
      } catch {
        if (alive) setWeatherError(true);
      } finally {
        if (alive) setWeatherLoading(false);
      }
    }

    void loadWeather();

    return () => {
      alive = false;
    };
  }, [adm4, weatherKey]);

  const { plants, retry } = usePlantCatalog(user?.adm4);

  const recommendations = useMemo(() => {
    return [...plants]
      .sort((left, right) => (right.score ?? -1) - (left.score ?? -1))
      .slice(0, 4);
  }, [plants]);

  const stageAtmosphere = useMemo(
    () => ({
      description: weather?.description ?? null,
      wind: weather?.wind ?? null,
      rain: weather?.rain ?? null,
      cloudCover: weather?.cloudCover ?? null,
      temp: weather?.temp ?? null,
    }),
    [weather],
  );

  const stageSpecimen = useMemo(() => {
    const name = recommendations[0]?.name.toLowerCase() ?? "";
    if (name.includes("cabai")) return 1;
    if (name.includes("kangkung")) return 0;
    return 2;
  }, [recommendations]);

  async function handleLogout() {
    await logoutSession();
    router.replace("/login");
    router.refresh();
  }

  if (userLoading) {
    return <PageLoader label="Memeriksa sesi..." />;
  }

  if (sessionStatus === "error") {
    return <PageLoader label="Gagal menghubungi server. Muat ulang halaman." />;
  }

  if (!user) {
    return <PageLoader label="Mengalihkan ke halaman masuk..." />;
  }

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
        : weather?.location || "Lokasi lahanmu";

  const regionSubtitle =
    [regency, province].filter(Boolean).join(", ") ||
    (user.adm4 ? `Kode wilayah ${user.adm4}` : "Wilayah belum terpetakan");

  const address =
    user.address?.trim() ||
    "Alamat lahan belum diisi. Lengkapi lewat halaman profil.";

  const topPlant = recommendations[0];
  const otherRecommendations = recommendations.slice(1);

  const heroDescription = topPlant
    ? weather
      ? `Suhu ${Math.round(weather.temp)}°C dan kelembapan ${Math.round(
          weather.humidity,
        )}% di ${village ? `Desa ${village}` : "lokasi lahanmu"}. ${topPlant.name} ${
          topPlant.temp === "—"
            ? "belum memiliki data suhu di katalog."
            : `memiliki rentang optimal ${topPlant.temp}.`
        }`
      : topPlant.description
    : "Katalog tanaman belum tersedia. Coba muat ulang beberapa saat lagi.";

  const weatherDescription = weather
    ? capitalize(weather.description)
    : weatherLoading
      ? "Memuat data BMKG..."
      : "Data belum tersedia";

  const apiStatus = weather
    ? "API BMKG · 200 OK"
    : weatherLoading
      ? "API BMKG · MEMUAT"
      : weatherError
        ? "API BMKG · OFFLINE"
        : "API BMKG · MENUNGGU";

  return (
    <main className="app-canvas flex min-h-screen flex-col text-[#171717]">
      <SiteNav user={user} onLogout={handleLogout} />

      <div className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div data-app-reveal="hero" className="mb-5 overflow-hidden rounded-[28px] border border-[#E7E8E0] bg-[#E6EDE3] shadow-[0_18px_44px_rgba(31,42,36,0.1)]">
          <AppStage
            variant="home"
            atmosphere={stageAtmosphere}
            specimenIndex={stageSpecimen}
            className="h-[300px] sm:h-[380px] lg:h-[430px]"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1fr)]">
          <section data-app-reveal="section" className="app-card flex flex-col p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3DC] text-[#4B6B00]">
                  <MapPin aria-hidden="true" size={17} strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <p className="app-eyebrow text-[#4B6B00]">Lokasi Lahan</p>
                  <p className="mt-1 truncate font-mono text-[10px] text-[#8A928B]">
                    adm4: {user.adm4 || "—"}
                  </p>
                </div>
              </div>

              <Link
                href="/profil"
                className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E7E8E0] bg-white/80 px-3.5 py-2 text-[10px] font-semibold text-[#2B2B2B] transition hover:border-[#B9C9A6] hover:text-[#3F7D26]"
              >
                <MapPin aria-hidden="true" size={11} />
                Ubah
              </Link>
            </div>

            <h1 className="mt-6 font-serif text-[clamp(2rem,3vw,2.65rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#171717]">
              {regionTitle}
            </h1>
            <p className="mt-2 text-sm text-[#6B6B6B]">{regionSubtitle}</p>

            <div className="mt-auto pt-6">
              <div className="flex items-start gap-2 border-t border-[#E7E8E0] pt-4 text-[12px] leading-relaxed text-[#5E5E5E]">
                <MapPin
                  aria-hidden="true"
                  size={14}
                  className="mt-0.5 shrink-0 text-[#8A928B]"
                />
                <span>{address}</span>
              </div>
            </div>
          </section>

          <section
            aria-label="Telemetri cuaca BMKG"
            data-app-reveal="section"
            className="app-card rounded-[26px] p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCEAC0] bg-[#F3F8E8] px-3 py-1 font-mono text-[9px] font-semibold tracking-[0.1em] text-[#4B6B00] uppercase">
                <Leaf aria-hidden="true" size={11} />
                Telemetry BMKG Aktif
              </span>
              <span className="font-mono text-[9px] tracking-[0.14em] text-[#8A928B] uppercase">
                {apiStatus}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[1.08fr_0.92fr_0.92fr] sm:grid-rows-2">
              <div className="flex min-h-[160px] flex-col justify-between rounded-[20px] border border-[#E7E8E0] bg-[#F7F7F2] p-5 sm:row-span-2">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] text-[#6B746D]">
                    Suhu &amp; Cuaca
                  </span>
                  <span className="text-[#4B6B00]">
                    {weather ? (
                      <WeatherGlyph
                        description={weather.description}
                        className="h-5 w-5"
                      />
                    ) : (
                      <CloudSun aria-hidden="true" className="h-5 w-5" />
                    )}
                  </span>
                </div>

                <div className="mt-6">
                  <p className="text-[46px] leading-none font-medium tracking-[-0.04em] text-[#171717]">
                    {weather ? Math.round(weather.temp) : "—"}
                    <span className="align-top text-lg font-medium text-[#4B6B00]">
                      °C
                    </span>
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#2B2B2B]">
                    {weatherDescription}
                  </p>
                </div>
              </div>

              <MetricCard
                icon={<Droplets aria-hidden="true" className="h-4 w-4" />}
                label="Kelembapan"
                value={weather ? `${Math.round(weather.humidity)}%` : "—"}
                accent
              />
              <MetricCard
                icon={<CloudRain aria-hidden="true" className="h-4 w-4" />}
                label="Curah Hujan"
                value={formatRain(weather?.rain ?? null)}
              />
              <MetricCard
                icon={<Wind aria-hidden="true" className="h-4 w-4" />}
                label="Angin"
                value={weather ? `${Math.round(weather.wind)} km/j` : "—"}
              />
              <MetricCard
                icon={<Gauge aria-hidden="true" className="h-4 w-4" />}
                label="Tekanan"
                value={formatPressure(weather?.pressure ?? null)}
              />
            </div>

            {weatherError ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[18px] border border-[#F0E4C8] bg-[#FDF8EC] px-3.5 py-2.5">
                <p className="text-[11px] text-[#7A5B12]">
                  Data cuaca gagal dimuat.
                </p>
                <button
                  type="button"
                  onClick={() => setWeatherKey((key) => key + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D5A8] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#7A5B12] transition hover:bg-[#FBF1DA]"
                >
                  <RefreshCw aria-hidden="true" size={11} />
                  Coba lagi
                </button>
              </div>
            ) : null}
          </section>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_390px]">
          <section aria-labelledby="rekomendasi-heading">
            <div data-app-reveal="section">
              <h2
                id="rekomendasi-heading"
                className="font-serif text-[clamp(2rem,3.4vw,2.6rem)] font-medium leading-[1.03] tracking-[-0.02em] text-[#171717]"
              >
                Cari <em className="italic text-[#9A4A2C]">Tanaman</em> Sekarang
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-[#6B6B6B]">
                Rekomendasi beberapa tanaman, klik untuk mendapatkan detail
                informasi
              </p>
              <span className="app-glass-pill mt-3 inline-flex rounded-full px-3.5 py-1.5 font-mono text-[10px] text-[#6B6B6B]">
                {recommendations.length} dari {plants.length} tanaman
              </span>
            </div>

            {topPlant ? (
              <article data-app-reveal="section" className="app-card mt-5 overflow-hidden">
                <div className="flex flex-col sm:flex-row">
                  <div className="relative h-44 w-full shrink-0 overflow-hidden bg-[#EBF4D3] sm:order-last sm:h-auto sm:w-[230px] sm:border-l sm:border-[#E7E8E0]">
                    <PlantPhoto
                      src={topPlant.image}
                      alt={`Foto ${topPlant.name}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 p-6 sm:p-7">
                    <p className="app-eyebrow text-[#4B6B00]">
                      Peringkat #1 · Kecocokan tertinggi
                    </p>
                    <h3 className="mt-2 font-serif text-[clamp(1.75rem,2.6vw,2.15rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#171717]">
                      {topPlant.name}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B6B6B]">
                      {heroDescription}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <span className="inline-flex rounded-full bg-[#E7F2D4] px-3.5 py-1.5 text-[11px] font-semibold text-[#4B6B00]">
                        {topPlant.score === null
                          ? "Data terbatas"
                          : `${topPlant.score}% cocok`}
                      </span>
                      <Link
                        href={`/tanaman/${topPlant.slug}`}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4B6B00] transition hover:text-[#3F7D26] hover:underline"
                      >
                        Lihat detail tanaman
                        <ArrowRight aria-hidden="true" size={12} />
                      </Link>
                    </div>

                    <div className="mt-5 border-t border-[#E7E8E0] pt-4">
                      <div className="flex flex-wrap gap-2">
                        {topPlant.temp !== "—" ? (
                          <IdealChip
                            tone="green"
                            label={`Suhu optimal: ${topPlant.temp}`}
                          />
                        ) : null}
                        {topPlant.humidity !== "—" ? (
                          <IdealChip
                            label={`Kelembapan: ${topPlant.humidity}`}
                          />
                        ) : null}
                        {topPlant.light !== "—" ? (
                          <IdealChip label={`Cahaya: ${topPlant.light}`} />
                        ) : null}
                        {topPlant.rainfall !== "—" ? (
                          <IdealChip
                            label={`Curah hujan: ${topPlant.rainfall}`}
                          />
                        ) : null}
                        {topPlant.months !== "—" ? (
                          <IdealChip label={`Bulan tanam: ${topPlant.months}`} />
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ) : (
              <article className="app-card mt-5 border-dashed border-[#DCEAC0] p-6 text-sm text-[#6B6B6B]">
                Belum ada tanaman yang bisa direkomendasikan. Coba muat ulang
                katalog.
                <button
                  type="button"
                  onClick={retry}
                  className="ml-2 font-semibold text-[#4B6B00] hover:underline"
                >
                  Muat ulang
                </button>
              </article>
            )}

            <div data-app-reveal="section" className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {otherRecommendations.map((item, index) => (
                <RecommendationCard
                  key={item.id ?? item.slug}
                  plant={item}
                  rank={index + 2}
                />
              ))}
            </div>

            <div data-app-reveal="section" className="app-card-soft mt-4 flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <p className="text-[12.5px] leading-relaxed text-[#5E5E5E]">
                Lihat daftar lengkap {plants.length} tanaman dengan filter suhu,
                hujan, dan bulan tanam.
              </p>
              <Link
                href="/tanaman"
                className="app-btn-primary shrink-0"
              >
                Lihat semua data tanaman
                <ArrowRight aria-hidden="true" size={14} />
              </Link>
            </div>
          </section>

          <HomeAssistant
            regionLabel={village ? `Desa ${village}` : "lokasi lahanmu"}
            weather={weather}
          />
        </div>
      </div>

      <AppFooter label="© 2026 AkuTani · Dashboard Iklim & Komoditas" />
    </main>
  );
}

function MetricCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-[18px] border border-[#E7E8E0] bg-[#F7F7F2] p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#6B746D]">{label}</span>
        <span className="text-[#4B6B00]">{icon}</span>
      </div>
      <p
        className={`mt-4 text-[23px] leading-none font-medium tracking-[-0.03em] ${
          accent ? "text-[#1F7A44]" : "text-[#171717]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function IdealChip({ label, tone }: { label: string; tone?: "green" }) {
  return (
    <span
      className={`rounded-full border px-3 py-1.5 text-[10px] ${
        tone === "green"
          ? "border-[#DCEAC0] bg-[#F3F8E8] text-[#4B6B00]"
          : "border-[#E7E8E0] bg-[#F7F7F2] text-[#6B6B6B]"
      }`}
    >
      {label}
    </span>
  );
}

function RecommendationCard({
  plant,
  rank,
}: {
  plant: KatalogTanaman;
  rank: number;
}) {
  return (
    <Link
      href={`/tanaman/${plant.slug}`}
      className="app-card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:border-[#CFE3AE] hover:shadow-[0_12px_28px_rgba(31,42,36,0.08)]"
    >
      <div className="relative h-28 w-full overflow-hidden bg-[#EBF4D3]">
        <PlantPhoto
          src={plant.image}
          alt={`Foto ${plant.name}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] text-[#8A928B]">#{rank}</span>
          <span className="rounded-full bg-[#E7F2D4] px-2 py-0.5 text-[10px] font-semibold text-[#4B6B00]">
            {plant.score === null ? "Data terbatas" : `${plant.score}%`}
          </span>
        </div>
        <h3 className="mt-2 font-serif text-[19px] font-medium leading-tight tracking-[-0.01em] text-[#171717]">
          {plant.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#6B6B6B]">
          {plant.description}
        </p>
        <p className="mt-2.5 font-mono text-[10px] text-[#8A928B]">
          {plant.temp}
        </p>
      </div>
    </Link>
  );
}
