"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MarketingPlant } from "@/lib/plant-catalog";

function Stat({ label }: { label: string }) {
  return (
    <span className="shrink-0 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.02] px-2 py-0.5 font-mono text-[11px] text-white/65">
      {label}
    </span>
  );
}

function PlantCard({ plant }: { plant: MarketingPlant }) {
  return (
    <div className="flex w-[200px] shrink-0 snap-start flex-col rounded-xl border border-white/10 bg-[#111111] p-4 sm:w-[168px] lg:w-[calc((100%-3rem)/5)]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-semibold">{plant.name}</p>
          {plant.scientificName ? (
            <p className="mt-0.5 truncate text-[12px] italic text-white/60">
              {plant.scientificName}
            </p>
          ) : null}
        </div>
        <span className="shrink-0 rounded-full border border-[#33552A] bg-[#152410] px-2 py-0.5 font-mono text-[11px] font-medium text-[#8BD267]">
          {plant.verified
            ? "Verified"
            : plant.source === "GROUNDED"
              ? "Grounded"
              : plant.source === "AI"
                ? "AI"
                : "Kurasi"}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-[12px] leading-relaxed text-white/65">
        {plant.description}
      </p>

      <div className="mt-auto flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
        {plant.temperature ? <Stat label={`Suhu ${plant.temperature}`} /> : null}
        {plant.humidity ? <Stat label={`RH ${plant.humidity}`} /> : null}
        {plant.rainfall ? (
          <Stat
            label={`Hujan ${plant.rainfall.replace(" mm/tahun", " mm/th")}`}
          />
        ) : null}
        {plant.light ? <Stat label={plant.light} /> : null}
        {plant.water ? <Stat label={`Air ${plant.water}`} /> : null}
      </div>
    </div>
  );
}

function RailButton({
  direction,
  disabled,
  onClick,
}: {
  direction: "left" | "right";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={
        direction === "left"
          ? "Geser komoditas ke kiri"
          : "Geser komoditas ke kanan"
      }
      className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:border-[#8BD267]/60 hover:text-[#8BD267] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8BD267] disabled:pointer-events-none disabled:border-white/5 disabled:text-white/20"
    >
      <Icon size={14} strokeWidth={1.75} />
    </button>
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
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#8BD267]">
            Katalog Tanaman
          </p>
          <h2 className="mt-1.5 text-[20px] font-semibold tracking-[-0.01em]">
            Data agronomis dari API AkuTani
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 font-mono text-[11px] text-white/60">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8BD267]" />
            {plants.length} komoditas
          </span>
          <div className="hidden items-center gap-1.5 sm:flex">
            <RailButton
              direction="left"
              disabled={!canScrollLeft}
              onClick={() => scrollByCards(-1)}
            />
            <RailButton
              direction="right"
              disabled={!canScrollRight}
              onClick={() => scrollByCards(1)}
            />
          </div>
        </div>
      </div>

      {plants.length > 0 ? (
        <>
          <div
            ref={railRef}
            tabIndex={0}
            role="region"
            aria-label="Katalog komoditas AkuTani"
            className="mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 motion-reduce:scroll-auto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8BD267] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {plants.map((plant) => (
              <PlantCard key={plant.id} plant={plant} />
            ))}
          </div>

          {canScrollRight ? (
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/60 sm:hidden">
              Geser ke samping untuk melihat komoditas lainnya
            </p>
          ) : null}
        </>
      ) : (
        <p className="mt-6 font-mono text-[12px] leading-relaxed text-white/55">
          Katalog tanaman belum tersedia. Periksa koneksi ke API server.
        </p>
      )}
    </div>
  );
}
