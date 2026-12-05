import { getMarketingPlants } from "@/lib/plant-catalog";
import { HeroCatalogReveal } from "./hero-catalog-reveal";
import { PlantRail } from "./plant-rail";

export function HeroCatalogSkeleton() {
  return (
    <div className="mt-14 w-full max-w-[960px] rounded-2xl bg-[#0A0A0A] p-5 text-left text-white sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <div className="h-2 w-24 animate-pulse rounded bg-white/10" />
          <div className="h-4 w-56 animate-pulse rounded bg-white/10" />
        </div>
        <div className="h-6 w-24 animate-pulse rounded-full bg-white/10" />
      </div>

      <div className="mt-5 flex gap-3 overflow-hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-[164px] w-[200px] shrink-0 animate-pulse rounded-xl border border-white/10 bg-[#111111] sm:w-[168px]"
          />
        ))}
      </div>

      <div className="mt-4 h-2 w-64 animate-pulse rounded bg-white/5" />
    </div>
  );
}

export async function HeroCatalog() {
  const plants = await getMarketingPlants();

  return (
    <HeroCatalogReveal>
      <div className="mt-14 w-full max-w-[960px] rounded-2xl bg-[#0A0A0A] p-5 text-left text-white sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#8BD267]">
            Katalog Tanaman
          </p>
          <p className="mt-1.5 text-[15px] font-semibold">
            Data agronomis dari API AkuTani
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 font-mono text-[9px] text-white/45">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8BD267]" />
          {plants.length} komoditas
        </span>
      </div>

      {plants.length > 0 ? (
        <PlantRail plants={plants} />
      ) : (
        <p className="mt-6 font-mono text-[11px] text-white/40">
          Katalog tanaman belum tersedia. Periksa koneksi ke API server.
        </p>
      )}

      <p className="mt-4 text-[9px] leading-relaxed text-white/30">
        Sebagian profil tanaman dibuat AI dan belum diverifikasi.
      </p>
      </div>
    </HeroCatalogReveal>
  );
}
