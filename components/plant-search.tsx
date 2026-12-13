"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Info,
  Search,
  Sparkles,
  Sprout,
  X,
} from "lucide-react";
import {
  demoPlants,
  plantCategories,
  searchPlants,
  type PlantCategory,
} from "@/lib/plants";
import { SiteNav } from "@/components/site-nav";
import { PlantCard } from "@/components/plant-card";

type Filter = "Semua" | PlantCategory;

const filters: Filter[] = ["Semua", ...plantCategories];
const popular = ["Kangkung", "Cabai", "Tomat", "Pakcoy"];

export function PlantSearch() {
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [filter, setFilter] = useState<Filter>("Semua");

  const matches = useMemo(() => searchPlants(submitted), [submitted]);
  const results = useMemo(
    () =>
      filter === "Semua"
        ? matches
        : matches.filter((plant) => plant.category === filter),
    [matches, filter],
  );
  const available = useMemo(
    () =>
      filter === "Semua"
        ? demoPlants
        : demoPlants.filter((plant) => plant.category === filter),
    [filter],
  );

  const hasQuery = submitted.trim().length > 0;
  const notFound = hasQuery && matches.length === 0;
  const visible = notFound ? available : results;

  function runSearch(value: string) {
    setInput(value);
    setSubmitted(value.trim());
  }

  function resetSearch() {
    setInput("");
    setSubmitted("");
  }

  return (
    <main className="min-h-screen bg-[#F8F9F6] pb-16 text-[#1F2A24]">
      <SiteNav />

      <div className="mx-auto mt-8 w-[calc(100%-2rem)] max-w-6xl sm:mt-10">
        <header className="max-w-2xl">
          <p className="flex items-center gap-2 text-xs font-medium text-[#6B746D]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7C9C3C]" />
            Database tanaman
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Cari tanaman untuk lahammu
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#6B746D]">
            Ketik nama tanaman, lalu lihat kebutuhan tumbuh dan panduan
            singkatnya. Nama daerah dan nama ilmiah juga bisa dipakai.
          </p>
        </header>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            runSearch(input);
          }}
          className="mt-6 rounded-3xl border border-[#E7E8E0] bg-white p-3 shadow-[0_1px_2px_rgba(31,42,36,0.04)] sm:p-4"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8A928B]"
              />
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Coba: cabai, tomat, kemangi..."
                aria-label="Nama tanaman"
                className="w-full rounded-2xl bg-[#F4F7EC] py-3.5 pl-11 pr-11 text-sm text-[#1F2A24] outline-none ring-[#7C9C3C] transition placeholder:text-[#9AA29B] focus:ring-2"
              />
              {input ? (
                <button
                  type="button"
                  onClick={() => setInput("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8A928B] transition hover:bg-white hover:text-[#1F2A24]"
                >
                  <X aria-hidden="true" size={15} />
                </button>
              ) : null}
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#2E4A32] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#243B28]"
            >
              <Search aria-hidden="true" size={16} />
              Cari tanaman
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
            <span className="text-[11px] font-medium text-[#8A928B]">
              Populer:
            </span>
            {popular.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => runSearch(name)}
                className="rounded-full border border-[#E7E8E0] bg-white px-3 py-1 text-[11px] font-medium text-[#5B665F] transition hover:border-[#CFE3AE] hover:bg-[#F3F8E8] hover:text-[#2E4A32]"
              >
                {name}
              </button>
            ))}
          </div>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter kategori">
            {filters.map((item) => {
              const active = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(item)}
                  className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                    active
                      ? "border-[#2E4A32] bg-[#2E4A32] text-white"
                      : "border-[#E7E8E0] bg-white text-[#5B665F] hover:border-[#CFE3AE] hover:text-[#2E4A32]"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-[#8A928B]">
            <Info aria-hidden="true" size={13} />
            Data grounded dari GBIF/ECOCROP; bulan tanam perlu verifikasi
          </p>
        </div>

        {notFound ? (
          <section className="mt-6 overflow-hidden rounded-3xl border border-[#DCEAC0] bg-white shadow-[0_1px_2px_rgba(31,42,36,0.04)]">
            <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-start sm:p-7">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E7F2D4] text-[#4B6B00]">
                <Sparkles aria-hidden="true" className="h-7 w-7" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-bold tracking-tight">
                  Profil “{submitted}” belum tersedia
                </h2>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#6B746D]">
                  Profil tanaman baru akan dibuat otomatis oleh AI, lengkap
                  dengan analisis kesesuaian untuk lokasi lahammu. Fitur ini
                  belum aktif pada versi pratinjau.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled
                    className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-[#E7F2D4] px-4 py-2.5 text-sm font-semibold text-[#5C7A2E] opacity-80"
                  >
                    <Sparkles aria-hidden="true" size={15} />
                    Buat profil dengan AI
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#4B6B00]">
                      Segera
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={resetSearch}
                    className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#4B6B00] transition hover:bg-[#F3F8E8]"
                  >
                    Kembali ke daftar
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <section className={notFound ? "mt-8" : "mt-7"} aria-live="polite">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                {notFound
                  ? "Tanaman yang tersedia"
                  : hasQuery
                    ? `Hasil untuk “${submitted}”`
                    : "Jelajahi tanaman"}
              </h2>
              <p className="mt-0.5 text-sm text-[#6B746D]">
                {notFound
                  ? "Coba salah satu tanaman berikut sebagai gantinya."
                  : `${results.length} tanaman ditemukan${
                      filter === "Semua" ? "" : ` di ${filter.toLowerCase()}`
                    }.`}
              </p>
            </div>
            {hasQuery && !notFound ? (
              <button
                type="button"
                onClick={resetSearch}
                className="text-sm font-semibold text-[#4B6B00] hover:underline"
              >
                Tampilkan semua
              </button>
            ) : null}
          </div>

          {visible.length > 0 ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {visible.map((plant) => (
                <PlantCard key={plant.slug} plant={plant} />
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-3xl border border-dashed border-[#DCEAC0] bg-white px-6 py-10 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F8E8] text-[#7C9C3C]">
                <Sprout aria-hidden="true" className="h-6 w-6" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#1F2A24]">
                Tidak ada tanaman pada kategori ini
              </p>
              <p className="mt-1 text-sm text-[#6B746D]">
                Ubah filter kategori atau tampilkan semua hasil pencarian.
              </p>
              <button
                type="button"
                onClick={() => setFilter("Semua")}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#2E4A32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#243B28]"
              >
                Tampilkan semua kategori
                <ArrowRight aria-hidden="true" size={14} />
              </button>
            </div>
          )}
        </section>

        <div className="mt-10 rounded-2xl bg-[#F1F4EA] px-5 py-4 text-sm text-[#5B665F]">
          <p className="font-medium text-[#2E4A32]">Ingin menambahkan tanaman lain?</p>
          <p className="mt-1 text-[13px] leading-relaxed">
            Pencarian berbasis AI dan analisis kesesuaian lokasi sedang
            disiapkan. Sementara ini, gunakan{" "}
            <Link href="/profil" className="font-semibold text-[#4B6B00] hover:underline">
              profil lahan
            </Link>{" "}
            untuk memastikan data lokasimu sudah benar.
          </p>
        </div>
      </div>
    </main>
  );
}
