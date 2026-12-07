import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Droplets,
  Info,
  Sparkles,
  Sun,
  Thermometer,
  Timer,
  Wind,
} from "lucide-react";
import { demoPlants, findPlant } from "@/lib/plants";
import { SiteNav } from "@/components/site-nav";
import { PlantPhoto } from "@/components/plant-photo";

type PlantPageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export function generateStaticParams() {
  return demoPlants.map((plant) => ({ slug: plant.slug }));
}

export async function generateMetadata({
  params,
}: PlantPageProps): Promise<Metadata> {
  const { slug } = await params;
  const plant = findPlant(slug);

  if (!plant) {
    return { title: "Tanaman tidak ditemukan | AkuTani" };
  }

  return {
    title: `${plant.name} | AkuTani`,
    description: plant.description,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function PlantDetailPage({ params }: PlantPageProps) {
  const { slug } = await params;
  const plant = findPlant(slug);

  if (!plant) {
    notFound();
  }

  const needs = [
    {
      icon: <Thermometer aria-hidden="true" className="h-4 w-4" />,
      label: "Suhu ideal",
      value: `${plant.tempMin}–${plant.tempMax} °C`,
    },
    {
      icon: <Droplets aria-hidden="true" className="h-4 w-4" />,
      label: "Kelembapan",
      value: `${plant.humidityMin}–${plant.humidityMax}%`,
    },
    {
      icon: <Wind aria-hidden="true" className="h-4 w-4" />,
      label: "Kebutuhan air",
      value: plant.water,
    },
    {
      icon: <Sun aria-hidden="true" className="h-4 w-4" />,
      label: "Kebutuhan cahaya",
      value: plant.light,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8F9F6] pb-16 text-[#1F2A24]">
      <SiteNav />

      <div className="mx-auto mt-6 w-[calc(100%-2rem)] max-w-6xl sm:mt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-[#8A928B]"
        >
          <Link href="/" className="transition hover:text-[#4B6B00]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/tanaman" className="transition hover:text-[#4B6B00]">
            Cari Tanaman
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#5B665F]">{plant.name}</span>
        </nav>

        <Link
          href="/tanaman"
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B6B00] transition hover:gap-2.5"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Kembali ke pencarian
        </Link>

        <div className="mt-4 grid gap-5 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
          <div className="relative overflow-hidden rounded-3xl border border-[#E7E8E0] bg-[#EBF4D3]">
            <PlantPhoto
              src={plant.image}
              alt={`Foto ${plant.name}`}
              className="h-64 w-full object-cover sm:h-80 lg:h-full lg:min-h-[380px]"
            />
            <span className="absolute left-4 top-4 rounded-full bg-white/92 px-3 py-1 text-[11px] font-medium text-[#2E4A32] backdrop-blur">
              {plant.category}
            </span>
          </div>

          <div className="flex flex-col rounded-3xl border border-[#E7E8E0] bg-white p-6 shadow-[0_1px_2px_rgba(31,42,36,0.04)] sm:p-7">
            <h1 className="text-3xl font-bold tracking-tight">{plant.name}</h1>
            <p className="mt-0.5 text-sm italic text-[#7C9C3C]">
              {plant.scientificName}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#5B665F]">
              {plant.description}
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F7F7F2] px-4 py-3">
                <dt className="flex items-center gap-1.5 text-[11px] text-[#8A928B]">
                  <Timer aria-hidden="true" size={12} />
                  Perkiraan panen
                </dt>
                <dd className="mt-1 text-sm font-semibold">{plant.harvest}</dd>
              </div>
              <div className="rounded-2xl bg-[#F7F7F2] px-4 py-3">
                <dt className="flex items-center gap-1.5 text-[11px] text-[#8A928B]">
                  <Info aria-hidden="true" size={12} />
                  Media tanam
                </dt>
                <dd className="mt-1 text-sm font-semibold">{plant.soil}</dd>
              </div>
            </dl>

            <div className="mt-auto pt-5">
              <Link
                href="/tanaman"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2E4A32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#243B28]"
              >
                Cari tanaman lain
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>
          </div>
        </div>

        <section className="mt-5 rounded-3xl border border-[#E7E8E0] bg-white p-6 shadow-[0_1px_2px_rgba(31,42,36,0.04)] sm:p-7">
          <h2 className="text-lg font-semibold">Kebutuhan tumbuh</h2>
          <p className="mt-0.5 text-sm text-[#6B746D]">
            Rentang kondisi yang umumnya membuat {plant.name.toLowerCase()}{" "}
            tumbuh optimal.
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {needs.map((need) => (
              <div
                key={need.label}
                className="rounded-2xl bg-[#F4F7EC] px-4 py-4"
              >
                <dt className="flex items-center gap-1.5 text-[11px] text-[#6A842C]">
                  {need.icon}
                  {need.label}
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-[#1F2A24]">
                  {need.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
          <section className="rounded-3xl border border-[#E7E8E0] bg-white p-6 shadow-[0_1px_2px_rgba(31,42,36,0.04)] sm:p-7">
            <h2 className="text-lg font-semibold">Panduan singkat</h2>
            <ul className="mt-4 space-y-3">
              {plant.tips.map((tip, index) => (
                <li
                  key={tip}
                  className="flex gap-3 text-sm leading-relaxed text-[#5B665F]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E7F2D4] text-[11px] font-semibold text-[#4B6B00]">
                    {index + 1}
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
          </section>

          <section className="relative overflow-hidden rounded-3xl border border-[#DCEAC0] bg-white p-6 shadow-[0_1px_2px_rgba(31,42,36,0.04)] sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#F1F7E4]"
            />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F2D4] px-3 py-1 text-[11px] font-semibold text-[#4B6B00]">
                <Sparkles aria-hidden="true" size={12} />
                Analisis lokasi
              </span>
              <h2 className="mt-3 text-lg font-semibold">
                Apakah cocok di lahammu?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6B746D]">
                Nanti sistem akan membandingkan suhu, kelembapan, dan curah
                hujan lokasimu dengan kebutuhan tanaman ini, lalu memberi
                rekomendasi waktu tanam.
              </p>

              <ul className="mt-4 space-y-2">
                {[
                  "Suhu & kelembapan lahan",
                  "Pola hujan bulan ini",
                  "Rekomendasi waktu tanam",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-[13px] text-[#5B665F]"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F1F7E4] text-[#7C9C3C]">
                      <Check aria-hidden="true" size={12} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled
                className="mt-5 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-[#E7F2D4] px-5 py-3 text-sm font-semibold text-[#5C7A2E]"
              >
                <Sparkles aria-hidden="true" size={15} />
                Analisis kesesuaian
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#4B6B00]">
                  Segera
                </span>
              </button>
              <p className="mt-2.5 text-center text-[11px] text-[#9AA29B]">
                Fitur AI belum aktif pada versi pratinjau.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
