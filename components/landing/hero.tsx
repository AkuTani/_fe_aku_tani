import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import ColorBends from "@/components/ColorBends";
import { HeroCatalog, HeroCatalogSkeleton } from "./hero-catalog";

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden bg-[#F7F7F5] px-5 py-16 selection:bg-[#E7F2D4] selection:text-[#16240F] sm:px-8 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-40"
      >
        <ColorBends
          colors={["#111827", "#4B5563", "#9CA3AF", "#E5E7EB", "#F9FAFB"]}
          rotation={90}
          speed={0.2}
          scale={1}
          frequency={1}
          warpStrength={1}
          mouseInfluence={1}
          noise={0.15}
          parallax={0.5}
          iterations={1}
          intensity={1.5}
          bandWidth={6}
          transparent
        />
      </div>

      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center text-center">
        <span
          data-motion="hero-badge"
          className="inline-flex items-center gap-2 rounded-full border border-[#D9E4C9] bg-white/70 px-4 py-2 font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[#4B6B00]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#7C9C3C]" />
          Integrasi Data Cuaca BMKG
        </span>

        <h1
          data-motion="hero-title"
          className="mt-8 w-full max-w-[760px] text-[32px] font-bold leading-[1.1] tracking-tight sm:text-[46px]"
        >
          Ketahui tanaman paling cocok
          <br className="hidden sm:block" /> sebelum Anda mulai menanam.
        </h1>

        <p
          data-motion="hero-desc"
          className="mt-5 w-full max-w-[560px] text-pretty text-[14px] leading-relaxed text-[#6B6B6B]"
        >
          AkuTani mencocokkan kondisi iklim lokal lahan Anda dari BMKG dengan
          kebutuhan agronomis setiap komoditas secara cepat dan terukur.
        </p>

        <div
          data-motion="hero-actions"
          className="mt-9 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center"
        >
          <Link
            href="/register"
            className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] px-6 py-3 text-[12px] font-semibold text-white transition hover:bg-[#1B2A10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26] sm:w-auto"
          >
            Coba cek kecocokan tanaman
            <ArrowRight
              size={15}
              strokeWidth={1.75}
              className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
            />
          </Link>
          <Link
            href="/arsitektur"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#D8D8D2] bg-white px-6 py-3 text-[12px] font-semibold text-[#1A1A1A] transition hover:border-[#B9C9A6] hover:text-[#3F7D26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26] sm:w-auto"
          >
            Lihat alur kerja
          </Link>
        </div>

        <Suspense fallback={<HeroCatalogSkeleton />}>
          <HeroCatalog />
        </Suspense>
      </div>
    </section>
  );
}
