"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CircleAlert, RefreshCw, Search, Sprout } from "lucide-react";
import { useSession, logoutSession } from "@/lib/use-session";
import { useRegionName } from "@/lib/use-region";
import { usePlantCatalog } from "@/lib/use-plant-catalog";
import { filterKatalog } from "@/lib/katalog-tanaman";
import { SiteNav } from "@/components/site-nav";
import { PageLoader } from "@/components/page-loader";
import { KatalogPlantCard } from "@/components/katalog-plant-card";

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

export function KatalogTanamanView() {
  const router = useRouter();
  const { user, loading: userLoading } = useSession();
  const { region } = useRegionName(user);
  const {
    plants,
    weather,
    loading,
    fallback,
    retry,
  } = usePlantCatalog(user?.adm4);

  const [query, setQuery] = useState("");
  const results = useMemo(() => filterKatalog(plants, query), [plants, query]);

  async function handleLogout() {
    await logoutSession();
    router.replace("/login");
    router.refresh();
  }

  if (userLoading || !user) {
    return <PageLoader label="Menyiapkan katalog..." />;
  }

  const village = titleCase(region?.village);
  const locationLabel = village ? `Desa ${village}` : "lahan Anda";
  const current = weather?.current ?? null;

  return (
    <main className="flex min-h-screen flex-col bg-[#F4F5F2] text-[#171717]">
      <SiteNav user={user} onLogout={handleLogout} />

      <div className="flex-1">
        <section className="mx-auto w-full max-w-[1320px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-[#171717] sm:text-4xl">
                Katalog Tanaman &amp; Komoditas
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#6B6B6B] sm:text-[15px]">
                Temukan tanaman yang paling sesuai untuk {locationLabel}.
                Bandingkan kebutuhan suhu, kelembapan, dan hujan tiap komoditas
                dengan kondisi iklim terkini.
              </p>
            </div>

            <div className="lg:pb-1">
              <div
                title={current?.location || undefined}
                className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#E5E7E1] bg-white px-4 py-2 text-xs text-[#6B6B6B] sm:text-sm"
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    current
                      ? "bg-[#6FA43A]"
                      : loading
                        ? "bg-[#C4C8C1]"
                        : "bg-[#C4A03A]"
                  }`}
                />
                {current ? (
                  <>
                    <span className="font-semibold text-[#171717]">
                      {Math.round(current.temp)}°C
                    </span>
                    <span aria-hidden="true" className="text-[#C4C8C1]">
                      ·
                    </span>
                    <span className="font-semibold text-[#171717]">
                      {Math.round(current.humidity)}% RH
                    </span>
                    <span aria-hidden="true" className="text-[#C4C8C1]">
                      ·
                    </span>
                    <span>{current.description}</span>
                  </>
                ) : (
                  <span>
                    {loading ? "Memuat cuaca..." : "Cuaca belum tersedia"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-6 w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#E5E7E1] bg-white p-3 sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8A928B]"
                />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari nama tanaman atau varietas (mis. Kangkung, Cabai, Tomat)..."
                  aria-label="Cari tanaman atau varietas"
                  className="w-full rounded-xl bg-[#F7F7F2] py-3 pl-11 pr-4 text-sm text-[#171717] outline-none ring-[#6FA43A] transition placeholder:text-[#9AA29B] focus:ring-2"
                />
              </div>

              <div
                aria-live="polite"
                className="shrink-0 rounded-xl border border-[#E5E7E1] bg-white px-4 py-2.5 text-center text-xs text-[#6B6B6B] sm:text-sm"
              >
                <span className="font-semibold text-[#171717]">
                  {results.length}
                </span>{" "}
                dari {plants.length} tanaman
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-6 w-full max-w-[1320px] px-4 pb-12 sm:px-6 lg:px-8">
          {fallback ? (
            <div
              role="status"
              className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E9D8B4] bg-[#FDF6E7] px-4 py-3 text-xs text-[#7A5B12] sm:text-sm"
            >
              <CircleAlert aria-hidden="true" size={16} className="shrink-0" />
              <p className="flex-1">
                Katalog server belum bisa dihubungi. Menampilkan data contoh
                sementara.
              </p>
              <button
                type="button"
                onClick={retry}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E0C892] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#7A5B12] transition hover:bg-[#FBF1DA] sm:text-xs"
              >
                <RefreshCw aria-hidden="true" size={12} />
                Coba lagi
              </button>
            </div>
          ) : null}

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((plant) => (
                <KatalogPlantCard key={plant.slug} plant={plant} />
              ))}
            </div>
          ) : plants.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCEAC0] bg-white px-6 py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1F7E4] text-[#6FA43A]">
                <Sprout aria-hidden="true" className="h-6 w-6" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#171717]">
                Belum ada data tanaman
              </p>
              <p className="mt-1 text-sm text-[#6B6B6B]">
                Katalog komoditas belum tersedia. Coba muat ulang beberapa saat
                lagi.
              </p>
              <button
                type="button"
                onClick={retry}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black"
              >
                Muat ulang
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#DCEAC0] bg-white px-6 py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1F7E4] text-[#6FA43A]">
                <Sprout aria-hidden="true" className="h-6 w-6" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#171717]">
                Tanaman tidak ditemukan
              </p>
              <p className="mt-1 text-sm text-[#6B6B6B]">
                Coba kata kunci lain, misalnya “kangkung” atau “tomat”.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black"
              >
                Tampilkan semua
              </button>
            </div>
          )}
        </section>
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

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#ECECE6] bg-white">
      <div className="h-40 w-full animate-pulse bg-[#EDEFE6] sm:h-44" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-2/3 animate-pulse rounded bg-[#EDEFE6]" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-[#F1F2EC]" />
        <div className="h-3 w-full animate-pulse rounded bg-[#F1F2EC]" />
        <div className="h-10 w-full animate-pulse rounded-xl bg-[#F7F7F2]" />
        <div className="h-9 w-full animate-pulse rounded-full bg-[#EDEFE6]" />
      </div>
    </div>
  );
}
