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
    <main className="flex min-h-screen flex-col bg-[#FFFFFF] text-[#171717]">
      <SiteNav user={user} onLogout={handleLogout} />

      <div className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <div className="grid gap-5 md:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)]">
          <section className="flex flex-col rounded-2xl border border-[#E5E7E1] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E9F4E9] text-[#1F7A44]">
                  <MapPin aria-hidden="true" size={17} strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.12em] text-[#6B6B6B] uppercase">
                    Lokasi Lahan
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-[#8A8A8A]">
                    adm4: {user.adm4 || "—"}
                  </p>
                </div>
              </div>

              <Link
                href="/profil"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E5E7E1] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#2B2B2B] transition hover:border-[#C9D8BD] hover:bg-[#F5F8F1]"
              >
                <MapPin aria-hidden="true" size={11} />
                Ubah
              </Link>
            </div>

            <h1 className="mt-6 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] sm:text-[32px]">
              {regionTitle}
            </h1>
            <p className="mt-2 text-sm text-[#6B6B6B]">{regionSubtitle}</p>

            <div className="mt-auto pt-6">
              <div className="flex items-start gap-2 border-t border-[#EDEFEA] pt-4 text-[12px] leading-relaxed text-[#5E5E5E]">
                <MapPin
                  aria-hidden="true"
                  size={14}
                  className="mt-0.5 shrink-0 text-[#8A8A8A]"
                />
                <span>{address}</span>
              </div>
            </div>
          </section>

          <section
            aria-label="Telemetri cuaca BMKG"
            className="rounded-2xl border border-[#E5E7E1] bg-white p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F7EE] px-2.5 py-1 text-[10px] font-semibold tracking-[0.06em] text-[#1F7A44] uppercase">
                <Leaf aria-hidden="true" size={11} />
                Telemetry BMKG Aktif
              </span>
              <span className="font-mono text-[9px] tracking-[0.12em] text-[#8A8A8A] uppercase">
                {apiStatus}
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-[1.08fr_0.92fr_0.92fr] sm:grid-rows-2">
              <div className="flex min-h-[155px] flex-col justify-between rounded-xl bg-[#F6F7F4] p-4 sm:row-span-2">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] text-[#7A7A7A]">
                    Suhu &amp; Cuaca
                  </span>
                  <span className="text-[#5B6B60]">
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
                  <p className="text-[42px] leading-none font-semibold tracking-[-0.04em]">
                    {weather ? Math.round(weather.temp) : "—"}
                    <span className="align-top text-lg font-medium">°C</span>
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
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF4F1] px-3 py-2.5">
                <p className="text-[11px] text-[#8A5A4A]">
                  Data cuaca gagal dimuat.
                </p>
                <button
                  type="button"
                  onClick={() => setWeatherKey((key) => key + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#2B2B2B] ring-1 ring-[#EADFD9] transition hover:bg-[#FFF8F5]"
                >
                  <RefreshCw aria-hidden="true" size={11} />
                  Coba lagi
                </button>
              </div>
            ) : null}
          </section>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_390px]">
          <section aria-labelledby="rekomendasi-heading">
            <div>
              <h2
                id="rekomendasi-heading"
                className="text-2xl font-semibold tracking-[-0.02em] sm:text-[26px]"
              >
                Cari Tanaman Sekarang
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6B6B6B]">
                Rekomendasi beberapa tanaman, klik untuk mendapatkan detail
                informasi
              </p>
              <span className="mt-3 inline-flex rounded-full border border-[#E5E7E1] bg-white px-3 py-1.5 text-[10px] text-[#6B6B6B]">
                {recommendations.length} dari {plants.length} tanaman
              </span>
            </div>

            {topPlant ? (
              <article className="mt-4 rounded-2xl border border-[#E5E7E1] bg-white p-5 sm:p-6">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#1F7A44] uppercase">
                  Peringkat #1 · Kecocokan tertinggi
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">
                  {topPlant.name}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B6B6B]">
                  {heroDescription}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="inline-flex rounded-full bg-[#1E9E55] px-3 py-1 text-[11px] font-semibold text-white">
                    {topPlant.score === null
                      ? "Data terbatas"
                      : `${topPlant.score}% cocok`}
                  </span>
                  <Link
                    href={`/tanaman/${topPlant.slug}`}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1F7A44] hover:underline"
                  >
                    Lihat detail tanaman
                    <ArrowRight aria-hidden="true" size={12} />
                  </Link>
                </div>

                <div className="mt-5 border-t border-[#EDEFEA] pt-4">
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
              </article>
            ) : (
              <article className="mt-4 rounded-2xl border border-dashed border-[#DCEAC0] bg-white p-5 text-sm text-[#6B6B6B] sm:p-6">
                Belum ada tanaman yang bisa direkomendasikan. Coba muat ulang
                katalog.
                <button
                  type="button"
                  onClick={retry}
                  className="ml-2 font-semibold text-[#1F7A44] hover:underline"
                >
                  Muat ulang
                </button>
              </article>
            )}

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {otherRecommendations.map((item, index) => (
                <RecommendationCard
                  key={item.id ?? item.slug}
                  plant={item}
                  rank={index + 2}
                />
              ))}
            </div>

            <div className="mt-3 rounded-xl border border-[#E5E7E1] bg-white p-5">
              <p className="text-[12px] leading-relaxed text-[#5E5E5E]">
                Lihat daftar lengkap {plants.length} tanaman dengan filter suhu,
                hujan, dan bulan tanam.
              </p>
              <Link
                href="/tanaman"
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#0C0C0C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#262626]"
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

      <footer className="border-t border-[#E5E7E1] bg-white">
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-[10px] text-[#8A8A8A] sm:px-6 sm:text-[11px] lg:px-8">
          <p>© 2026 AkuTani · Dashboard Iklim &amp; Komoditas</p>
          <p className="font-mono tracking-[0.14em] uppercase">
            Iklim · Tanaman · Presisi
          </p>
        </div>
      </footer>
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
    <div className="rounded-xl bg-[#F6F7F4] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#7A7A7A]">{label}</span>
        <span className="text-[#6B7A6F]">{icon}</span>
      </div>
      <p
        className={`mt-4 text-[22px] leading-none font-semibold tracking-[-0.02em] ${
          accent ? "text-[#1F8A4C]" : "text-[#1B1B1B]"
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
          ? "border-[#D7EBDD] bg-[#EFF8F2] text-[#2B6B45]"
          : "border-[#E5E7E1] bg-[#F7F8F5] text-[#6B6B6B]"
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
      className="group rounded-xl border border-[#E5E7E1] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#C9D8BD] hover:shadow-[0_8px_20px_rgba(20,40,25,0.06)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] text-[#8A8A8A]">#{rank}</span>
        <span className="rounded-full bg-[#E9F7EE] px-2 py-0.5 text-[10px] font-semibold text-[#1F7A44]">
          {plant.score === null ? "Data terbatas" : `${plant.score}%`}
        </span>
      </div>
      <h3 className="mt-2 text-base font-semibold tracking-[-0.01em]">
        {plant.name}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#6B6B6B]">
        {plant.description}
      </p>
      <p className="mt-2 text-[10px] text-[#8A928B]">{plant.temp}</p>
    </Link>
  );
}
