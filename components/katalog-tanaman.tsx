"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  House,
  LogOut,
  Search,
  Sprout,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import {
  filterKatalogTanaman,
  katalogTanaman,
} from "@/lib/katalog-tanaman";
import { KatalogPlantCard } from "@/components/katalog-plant-card";

const navItems: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/tanaman", label: "Tanaman", icon: Sprout },
  { href: "/profil", label: "Profile", icon: UserRound },
];

export function KatalogTanamanView() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const results = useMemo(() => filterKatalogTanaman(query), [query]);

  return (
    <main className="flex min-h-screen flex-col bg-white text-[#171A16]">
      <header className="sticky top-0 z-40 border-b border-[#ECECE6] bg-white/95 backdrop-blur">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-3 sm:px-6 sm:py-3.5 lg:px-8">
          <Link
            href="/"
            aria-label="AkuTani, ke halaman utama"
            className="flex items-center"
          >
            <Image
              src="/logo-wordmark.png"
              alt="AkuTani"
              width={753}
              height={461}
              priority
              className="h-8 w-auto object-contain sm:h-10"
            />
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="flex items-center gap-1 justify-self-center rounded-full bg-[#F4F4EF] p-1"
          >
            {navItems.map(({ href, label, icon: Icon }) => {
              const active =
                pathname === href || pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${
                    active
                      ? "bg-[#171A16] text-white shadow-sm"
                      : "text-[#5B665F] hover:bg-white hover:text-[#171A16]"
                  }`}
                >
                  <Icon aria-hidden="true" size={15} />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 justify-self-end sm:gap-3">
            <span className="hidden items-center rounded-full bg-[#F4F4EF] px-3 py-1.5 text-xs font-medium text-[#4B4F49] md:inline-flex">
              abagaz.tani
            </span>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6F6A] transition hover:text-[#171A16] sm:text-sm"
            >
              <LogOut aria-hidden="true" size={15} className="hidden sm:block" />
              Keluar
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1">
        <section className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-[#171A16] sm:text-4xl">
                Katalog Tanaman &amp; Komoditas
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#6B6F6A] sm:text-[15px]">
                Tampilan kolom ringkas (4 kolom) untuk memindai komoditas lebih
                cepat dan langsung menganalisis kecocokan lahan Desa Punten.
              </p>
            </div>

            <div className="lg:pb-1">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#ECECE6] bg-white px-4 py-2 text-xs text-[#6B6F6A] sm:text-sm">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#6FA43A]"
                />
                <span className="font-semibold text-[#171A16]">18°C</span>
                <span aria-hidden="true" className="text-[#C4C8C1]">
                  ·
                </span>
                <span className="font-semibold text-[#171A16]">74% RH</span>
                <span aria-hidden="true" className="text-[#C4C8C1]">
                  ·
                </span>
                <span>Dataran Tinggi</span>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-6 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#ECECE6] bg-white p-3 sm:p-4">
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
                  className="w-full rounded-xl bg-[#F7F7F2] py-3 pl-11 pr-4 text-sm text-[#171A16] outline-none ring-[#6FA43A] transition placeholder:text-[#9AA29B] focus:ring-2"
                />
              </div>

              <div
                aria-live="polite"
                className="shrink-0 rounded-xl border border-[#ECECE6] bg-white px-4 py-2.5 text-center text-xs text-[#6B6F6A] sm:text-sm"
              >
                <span className="font-semibold text-[#171A16]">
                  {results.length}
                </span>{" "}
                dari {katalogTanaman.length} tanaman
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-6 w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          {results.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((plant) => (
                <KatalogPlantCard key={plant.slug} plant={plant} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#DCEAC0] bg-white px-6 py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1F7E4] text-[#6FA43A]">
                <Sprout aria-hidden="true" className="h-6 w-6" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#171A16]">
                Tanaman tidak ditemukan
              </p>
              <p className="mt-1 text-sm text-[#6B6F6A]">
                Coba kata kunci lain, misalnya “kangkung” atau “tomat”.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#171A16] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black"
              >
                Tampilkan semua
              </button>
            </div>
          )}
        </section>
      </div>

      <footer className="border-t border-[#ECECE6] bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-[11px] text-[#8A928B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 AkuTani · Dashboard Iklim &amp; Komoditas</p>
          <p className="uppercase tracking-[0.2em]">Iklim · Tanaman · Presisi</p>
        </div>
      </footer>
    </main>
  );
}
