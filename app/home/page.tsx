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
import { HomePlantCard } from "@/components/home-plant-card";

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

function greetingFor(hour: number) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

const homePhotos: Record<string, string> = {
  kangkung: "/_kangkung.jpg",
  cabai: "/_cabai.jpg",
  pakcoy: "/Pakcoy.webp",
};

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
    let alive = true;

    async function checkToken() {
      if (!getToken()) {
        router.replace("/login");
        return;
      }

      if (alive) setReady(true);
    }

    void checkToken();

    return () => {
      alive = false;
    };
  }, [router]);

  useEffect(() => {
    let alive = true;

    async function readClock() {
      const value = new Date();
      if (alive) setNow(value);
    }

    void readClock();

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!userLoading && !getToken()) {
      router.replace("/login");
    }
  }, [ready, userLoading, router]);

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
        if (alive) setWeather(next);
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
        <section
          aria-label="Cuaca lahan dan aksi cepat"
          className="grid gap-4 lg:grid-cols-3 lg:gap-5"
        >
          <div className="relative overflow-hidden rounded-3xl bg-[#E9F2D5] p-6 sm:p-8 lg:col-span-2">
            <div className="grid h-full items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
              <div>
                <p className="flex items-center gap-2 text-xs font-medium text-[#5B6B54]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7C9C3C]" />
                  {dateLabel}
                </p>
                <h1 className="mt-3 text-[1.75rem] font-bold leading-[1.15] tracking-tight text-[#1F3D2A] sm:text-[2rem] xl:text-[2.5rem]">
                  {greeting}, {displayName}!
                </h1>
                <p className="mt-5 flex items-center gap-2 text-xs font-medium text-[#4F6347]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6B8B3A]" />
                  Pantauan cuaca aktif
                </p>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(31,42,36,0.06)] sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FDF3C7] text-[#B98900]">
                      {weather ? (
                        <WeatherGlyph description={weather.description} />
                      ) : (
                        <CloudSun aria-hidden="true" className="h-6 w-6" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-[#1F2A24] sm:text-base">
                        {weather
                          ? capitalize(weather.description)
                          : weatherLoading
                            ? "Memuat cuaca..."
                            : "Cuaca belum tersedia"}
                      </h2>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#6B746D]">
                        <MapPin aria-hidden="true" size={11} />
                        <span className="truncate">
                          {weather?.location || "Lokasi lahanmu"}
                        </span>
                      </p>
                    </div>
                  </div>

                  {weather ? (
                    <p className="shrink-0 text-3xl font-semibold tracking-tight text-[#1F3D2A] sm:text-4xl">
                      {Math.round(weather.temp)}
                      <span className="align-top text-base">°C</span>
                    </p>
                  ) : null}
                </div>

                {weather ? (
                  <>
                    <dl className="mt-4 grid grid-cols-3 divide-x divide-[#DCEAC0] rounded-xl bg-[#EBF4D3] px-1 py-3 text-center">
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
                    <p className="mt-2.5 text-[10px] leading-relaxed text-[#8A928B]">
                      Prakiraan terdekat dari BMKG untuk wilayah{" "}
                      {weather.location || "lahanmu"}.
                    </p>
                  </>
                ) : weatherError ? (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F7F7F2] px-3 py-3">
                    <p className="text-xs text-[#6B746D]">
                      Data cuaca gagal dimuat.
                    </p>
                    <button
                      type="button"
                      onClick={() => setWeatherKey((key) => key + 1)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-[#2E4A32] ring-1 ring-[#E7E8E0] transition hover:bg-[#F3F6EC]"
                    >
                      <RefreshCw aria-hidden="true" size={12} />
                      Coba lagi
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((item) => (
                      <div
                        key={item}
                        className="h-16 animate-pulse rounded-xl bg-[#F1F4EA]"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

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

        <section className="mt-10" aria-labelledby="tanaman-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="tanaman-heading"
                className="text-2xl font-bold tracking-tight text-[#1F2A24] sm:text-3xl"
              >
                Lihat sedikit tanaman di sini
              </h2>
              <p className="mt-1.5 text-sm text-[#6B746D]">
                Kenali kebutuhan tumbuhnya sebelum mulai menanam. Nilai
                kebutuhan di bawah adalah contoh data.
              </p>
            </div>
            <span className="rounded-full bg-[#E7F2D4] px-3.5 py-1.5 text-xs font-semibold text-[#4B6B00]">
              {recommendations.length} tanaman
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {recommendations.map((plant) => (
              <HomePlantCard
                key={plant.slug}
                plant={plant}
                photo={homePhotos[plant.slug] ?? plant.image}
              />
            ))}
          </div>
        </section>

        <section className="mt-10 overflow-hidden rounded-3xl bg-[#2E4A32] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#2E4A32]">
                <Sparkles aria-hidden="true" size={12} />
                Integrasi AI Chat
              </span>
              <h2 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
                Tanaman rekomendasi berdasarkan lokasi anda
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#DDE9CC]">
                Temukan berbagai tanaman yang cocok dengan kondisi wilayah anda
                sekarang, beserta cara menanam dan merawatnya.
              </p>
            </div>
            <Link
              href="/tanaman"
              className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#1F2A24] transition hover:bg-[#EAF3D6]"
            >
              Pergi Sekarang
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
