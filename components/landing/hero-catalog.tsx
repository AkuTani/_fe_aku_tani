import { getMarketingPlants } from "@/lib/plant-catalog";
import { PlantRail } from "./plant-rail";

export function HeroCatalogSkeleton() {
  return (
    <div className="mt-12 w-full max-w-[960px] rounded-2xl bg-[#0A0A0A] p-5 text-left text-white sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <div className="h-2 w-24 animate-pulse rounded bg-white/10" />
          <div className="h-4 w-56 animate-pulse rounded bg-white/10" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-6 w-24 animate-pulse rounded-full bg-white/10" />
          <div className="hidden items-center gap-1.5 sm:flex">
            <div className="h-7 w-7 animate-pulse rounded-full bg-white/10" />
            <div className="h-7 w-7 animate-pulse rounded-full bg-white/10" />
          </div>
        </div>
      </div>

      <div className="mt-5 flex gap-3 overflow-hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-[197px] w-[200px] shrink-0 animate-pulse rounded-xl border border-white/10 bg-[#111111] sm:h-[207px] sm:w-[168px] lg:w-[calc((100%-3rem)/5)]"
          />
        ))}
      </div>

      <div className="mt-3 h-2 w-52 animate-pulse rounded bg-white/5 sm:hidden" />
      <div className="mt-4 h-2 w-64 animate-pulse rounded bg-white/5" />
    </div>
  );
}

export async function HeroCatalog() {
  const plants = await getMarketingPlants();

  return (
    <div data-motion="hero-panel" className="flex w-full justify-center">
      <div className="mt-12 w-full max-w-[960px] rounded-2xl bg-[#0A0A0A] p-5 text-left text-white selection:bg-[#8BD267]/25 selection:text-white sm:p-7">
        <PlantRail plants={plants} />

        <p className="mt-4 text-[12px] leading-relaxed text-white/55">
          Data agronomi berasal dari GBIF dan FAO ECOCROP. Bulan tanam dari
          pencarian Claude dan perlu verifikasi manusia.
        </p>
      </div>
    </div>
  );
}
