"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MarketingPlant } from "@/lib/plant-catalog";

function Stat({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/[0.02] px-2 py-0.5 font-mono text-[8.5px] text-white/50">
      {label}
    </span>
  );
}

function PlantCard({ plant }: { plant: MarketingPlant }) {
  return (
    <div className="flex w-[200px] shrink-0 snap-start flex-col rounded-xl border border-white/10 bg-[#111111] p-4 sm:w-[168px]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-semibold">{plant.name}</p>
          {plant.scientificName ? (
            <p className="mt-0.5 truncate text-[9.5px] italic text-white/35">
              {plant.scientificName}
            </p>
          ) : null}
        </div>
        <span className="shrink-0 rounded-full border border-[#33552A] bg-[#152410] px-2 py-0.5 font-mono text-[8px] font-medium text-[#8BD267]">
          {plant.verified ? "Verified" : "AI"}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-[10px] leading-relaxed text-white/45">
        {plant.description}
      </p>

      <div className="mt-auto flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
        {plant.temperature ? <Stat label={`Suhu ${plant.temperature}`} /> : null}
        {plant.humidity ? <Stat label={`RH ${plant.humidity}`} /> : null}
        {plant.light ? <Stat label={plant.light} /> : null}
        {plant.water ? <Stat label={`Air ${plant.water}`} /> : null}
      </div>
    </div>
  );
}

export function PlantRail({ plants }: { plants: MarketingPlant[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    setCanScrollLeft(rail.scrollLeft > 4);
    setCanScrollRight(
      rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4,
    );
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    updateScrollState();

    const observer = new ResizeObserver(updateScrollState);
    observer.observe(rail);
    rail.addEventListener("scroll", updateScrollState, { passive: true });

    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", updateScrollState);
    };
  }, [plants.length, updateScrollState]);

  const scrollByCards = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;

    rail.scrollBy({
      left: direction * Math.max(rail.clientWidth * 0.75, 320),
      behavior: "smooth",
    });
  };

  return (
    <div className="relative mt-5">
      <div
        ref={railRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {plants.map((plant) => (
          <PlantCard key={plant.id} plant={plant} />
        ))}
      </div>

      {canScrollLeft ? (
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#0A0A0A] to-transparent" />
      ) : null}
      {canScrollRight ? (
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#0A0A0A] to-transparent" />
      ) : null}

      {canScrollLeft ? (
        <button
          type="button"
          onClick={() => scrollByCards(-1)}
          aria-label="Geser komoditas ke kiri"
          className="absolute left-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#0A0A0A]/90 text-white/70 backdrop-blur transition hover:border-[#8BD267] hover:text-[#8BD267]"
        >
          <ChevronLeft size={16} />
        </button>
      ) : null}
      {canScrollRight ? (
        <button
          type="button"
          onClick={() => scrollByCards(1)}
          aria-label="Geser komoditas ke kanan"
          className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#0A0A0A]/90 text-white/70 backdrop-blur transition hover:border-[#8BD267] hover:text-[#8BD267]"
        >
          <ChevronRight size={16} />
        </button>
      ) : null}

      {canScrollRight ? (
        <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/30">
          Geser ke samping untuk melihat komoditas lainnya
        </p>
      ) : null}
    </div>
  );
}
