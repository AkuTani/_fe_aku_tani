"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Cloud,
  CloudRain,
  CloudSun,
  Droplets,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  UserRound,
  Wind,
} from "lucide-react";
import {
  getToken,
  getWeatherNow,
  type WeatherNow,
} from "@/lib/api";
import { useSession } from "@/lib/use-session";
import { demoPlants } from "@/lib/plants";
import { SiteNav } from "@/components/site-nav";
import { PlantCard } from "@/components/plant-card";

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

function greetingFor(hour: number) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

function WeatherGlyph({ description }: { description: string }) {
  const text = description.toLowerCase();
  if (text.includes("hujan") || text.includes("petir")) {
    return <CloudRain aria-hidden="true" className="h-6 w-6" />;
  }
  if (text.includes("berawan")) {
    return <Cloud aria-hidden="true" className="h-6 w-6" />;
  }
  if (text.includes("cerah")) {
    return <Sun aria-hidden="true" className="h-6 w-6" />;
  }
  return <CloudSun aria-hidden="true" className="h-6 w-6" />;
}

export default function Home() {
  const router = useRouter();
  const { user, loading: userLoading } = useSession();
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  const [weather, setWeather] = useState<WeatherNow | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(false);
  const [weatherKey, setWeatherKey] = useState(0);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/Login");
      return;
    }
    setReady(true);
  }, [router]);

  useEffect(() => {
    setNow(new Date());
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!userLoading && !getToken()) {
      router.replace("/Login");
    }
  }, [ready, userLoading, router]);

  const adm4 = user?.adm4;

  useEffect(() => {
    if (!adm4) return;

    let alive = true;
    setWeatherLoading(true);
    setWeatherError(false);

    getWeatherNow(adm4)
      .then((next) => {
        if (alive) setWeather(next);
      })
      .catch(() => {
        if (alive) setWeatherError(true);
      })
      .finally(() => {
        if (alive) setWeatherLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [adm4, weatherKey]);

  if (!ready) {
    return <PageLoader />;
  }

  const displayName = user?.username
    ? capitalize(user.username)
    : "Petani";
  const greeting = now ? greetingFor(now.getHours()) : "Selamat datang";
  const dateLabel = now
    ? now.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Ringkasan hari ini";
  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : undefined;
  const recommendations = demoPlants.slice(0, 3);

  return (
    <main className="min-h-screen bg-[#F8F9F6] pb-16 text-[#1F2A24]">
      <SiteNav initials={initials} />

      <div className="mx-auto mt-8 w-[calc(100%-2rem)] max-w-6xl sm:mt-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-[#6B746D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7C9C3C]" />
              {dateLabel}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {greeting}, {displayName}!
            </h1>
            <p className="mt-1.5 text-sm text-[#6B746D]">
              Pantau cuaca lahan dan temukan tanaman yang cocok hari ini.
            </p>
          </div>

          <Link
            href="/tanaman"
            className="inline-flex items-center gap-2 rounded-full bg-[#2E4A32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#243B28]"
          >
            <Search aria-hidden="true" size={16} />
            Cari tanaman
          </Link>
        </header>

        <section
          aria-label="Cuaca lahan dan aksi cepat"
          className="mt-6 grid gap-4 lg:grid-cols-3 lg:gap-5"
        >
          <article className="relative overflow-hidden rounded-3xl border border-[#E7E8E0] bg-white p-5 shadow-[0_1px_2px_rgba(31,42,36,0.04)] sm:p-6 lg:col-span-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#EAF3D6]"
            />

            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FDF3C7] text-[#B98900]">
                    {weather ? (
                      <WeatherGlyph description={weather.description} />
                    ) : (
                      <CloudSun aria-hidden="true" className="h-6 w-6" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold">
                      {weather
                        ? capitalize(weather.description)
                        : weatherLoading
                          ? "Memuat cuaca..."
                          : "Cuaca belum tersedia"}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-[#6B746D]">
                      <MapPin aria-hidden="true" size={12} />
                      <span className="truncate">
                        {weather?.location || "Lokasi lahanmu"}
                      </span>
                    </p>
                  </div>
                </div>

                {weather ? (
                  <p className="shrink-0 text-4xl font-semibold tracking-tight">
                    {Math.round(weather.temp)}
                    <span className="align-top text-lg">°C</span>
                  </p>
                ) : null}
              </div>

              {weather ? (
                <dl className="mt-5 grid grid-cols-3 divide-x divide-[#DCEAC0] rounded-2xl bg-[#EBF4D3] px-2 py-4 text-center">
                  <Metric
                    icon={<Droplets aria-hidden="true" className="h-4 w-4" />}
                    label="Kelembapan"
                    value={`${Math.round(weather.humidity)}%`}
                  />
                  <Metric
                    icon={<Wind aria-hidden="true" className="h-4 w-4" />}
                    label="Angin"
                    value={`${Math.round(weather.wind)} km/j`}
                  />
                  <Metric
                    icon={<MapPin aria-hidden="true" className="h-4 w-4" />}
                    label="Sumber"
                    value="BMKG"
                  />
                </dl>
              ) : weatherError ? (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F7F2] px-4 py-4">
                  <p className="text-sm text-[#6B746D]">
                    Data cuaca gagal dimuat. Periksa koneksi lalu coba lagi.
                  </p>
                  <button
                    type="button"
                    onClick={() => setWeatherKey((key) => key + 1)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-[#2E4A32] ring-1 ring-[#E7E8E0] transition hover:bg-[#F3F6EC]"
                  >
                    <RefreshCw aria-hidden="true" size={13} />
                    Coba lagi
                  </button>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {[0, 1, 2].map((item) => (
                    <div
                      key={item}
                      className="h-[76px] animate-pulse rounded-2xl bg-[#F1F4EA]"
                    />
                  ))}
                </div>
              )}

              {weather ? (
                <p className="mt-3 text-[11px] text-[#8A928B]">
                  Prakiraan terdekat dari BMKG untuk wilayah{" "}
                  {weather.location || "lahanmu"}.
                </p>
              ) : null}
            </div>
          </article>

          <aside className="rounded-3xl bg-[#2E4A32] p-5 text-white sm:p-6">
            <h2 className="text-sm font-semibold">Aksi cepat</h2>
            <div className="mt-4 space-y-2">
              <QuickAction
                href="/tanaman"
                icon={<Search aria-hidden="true" size={17} />}
                label="Cari tanaman"
                hint="Lihat kebutuhan tumbuh"
              />
              <QuickAction
                href="/profil"
                icon={<UserRound aria-hidden="true" size={17} />}
                label="Profil lahan"
                hint="Periksa data lokasi kamu"
              />
              <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 opacity-70">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                  <Sparkles aria-hidden="true" size={17} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">Chat dengan AI</p>
                  <p className="text-[11px] text-white/60">Segera hadir</p>
                </div>
              </div>
            </div>
            <p className="mt-5 text-[11px] leading-relaxed text-white/50">
              Profil tanaman otomatis dan analisis kesesuaian lahan akan aktif
              setelah integrasi AI selesai.
            </p>
          </aside>
        </section>

        <section className="mt-10" aria-labelledby="rekomendasi-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="rekomendasi-heading" className="text-lg font-semibold">
                Rekomendasi tanaman
              </h2>
              <p className="mt-0.5 text-sm text-[#6B746D]">
                Pilihan populer yang cocok untuk iklim tropis.
              </p>
            </div>
            <Link
              href="/tanaman"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B6B00] hover:underline"
            >
              Lihat semua
              <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {recommendations.map((plant) => (
              <PlantCard key={plant.slug} plant={plant} />
            ))}
          </div>
        </section>

        <section className="mt-10 overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#7A9632_0%,#4F6B1C_100%)] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white">
                <Sparkles aria-hidden="true" size={12} />
                Segera hadir · Profil tanaman AI
              </span>
              <h2 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
                Tidak menemukan tanamanmu?
              </h2>
              <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#EAF3D6]">
                Nanti kamu bisa menambahkan tanaman apa pun. AI akan menyusun
                profilnya dan menilai kesesuaiannya dengan lokasi lahammu.
              </p>
            </div>
            <Link
              href="/tanaman"
              className="inline-flex items-center gap-2 rounded-full bg-[#FDE047] px-5 py-3 text-sm font-semibold text-[#1F2A24] transition hover:bg-[#FCD34D]"
            >
              Jelajahi tanaman
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </section>

        <p className="mt-8 text-center text-[11px] text-[#9AA29B]">
          Data cuaca bersumber dari BMKG. Data tanaman pada pratinjau ini masih
          berupa kurasi manual.
        </p>
      </div>
    </main>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 px-1">
      <span className="text-[#7C9C3C]">{icon}</span>
      <dt className="text-[11px] text-[#6A842C]">{label}</dt>
      <dd className="text-sm font-semibold leading-5">{value}</dd>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  label,
  hint,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 transition hover:bg-white/15"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#EAF3D6]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="truncate text-[11px] text-white/60">{hint}</p>
      </div>
      <ArrowRight
        aria-hidden="true"
        size={15}
        className="shrink-0 text-white/50 transition group-hover:translate-x-0.5 group-hover:text-white"
      />
    </Link>
  );
}

function PageLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F9F6] text-[#1F2A24]">
      <div className="flex flex-col items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F2D4] text-[#4B6B00]">
          <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin" />
        </span>
        <p className="text-sm text-[#6B746D]">Menyiapkan halaman...</p>
      </div>
    </main>
  );
}
