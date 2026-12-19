"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  Cloud,
  CloudRain,
  CloudSun,
  MapPin,
  Plus,
  Sprout,
  Sun,
} from "lucide-react";
import type { WeatherNow } from "@/lib/api";
import type { KatalogTanaman } from "@/lib/katalog-tanaman";
import { inferWeatherKind } from "@/components/app-3d/climate";
import { PlantPhoto } from "@/components/plant-photo";

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatRain(value: number | null) {
  if (value === null) return "—";
  return `${Number.isInteger(value) ? value : value.toFixed(1)} mm`;
}

export function ForecastStageOverlay({
  step,
  current,
  regionTitle,
  adm4,
  plants,
}: {
  step: number;
  current: WeatherNow | null;
  regionTitle: string;
  adm4: string | null;
  plants: KatalogTanaman[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const weatherKind = inferWeatherKind({
    description: current?.description ?? null,
    rain: current?.rain ?? null,
    cloudCover: current?.cloudCover ?? null,
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const chips = root.querySelectorAll<HTMLElement>(".sim-chip");
      const card = root.querySelector<HTMLElement>(".sim-weather-card");
      const metric = root.querySelectorAll<HTMLElement>(".sim-metric");
      const drops = root.querySelectorAll<HTMLElement>(".sim-drop");
      const winds = root.querySelectorAll<HTMLElement>(".sim-wind");
      const cloud = root.querySelector<HTMLElement>(".sim-weather-cloud");
      const sun = root.querySelector<HTMLElement>(".sim-weather-sun");
      const glow = root.querySelector<HTMLElement>(".sim-weather-glow");
      const plantChips = root.querySelectorAll<HTMLElement>(".sim-plant-chip");
      const addCard = root.querySelector<HTMLElement>(".sim-add-card");
      const addIcon = root.querySelector<HTMLElement>(".sim-add-plus");
      const addDot = root.querySelectorAll<HTMLElement>(".sim-add-dot");
      const locCard = root.querySelector<HTMLElement>(".sim-loc-card");
      const radars = root.querySelectorAll<HTMLElement>(".sim-radar");
      const pin = root.querySelector<HTMLElement>(".sim-pin");

      if (step === 0) {
        gsap.fromTo(
          chips,
          { opacity: 0, y: 14, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            stagger: 0.08,
            ease: "back.out(1.5)",
            clearProps: "transform",
          },
        );
        gsap.to(chips, {
          y: -3,
          duration: 1.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          stagger: 0.16,
          delay: 0.6,
        });
      }

      if (step === 1 && card) {
        gsap.fromTo(
          card,
          { opacity: 0, y: 18, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
        gsap.fromTo(
          metric,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.07,
            delay: 0.12,
            ease: "power2.out",
            clearProps: "transform",
          },
        );
        root
          .querySelectorAll<HTMLElement>(".sim-count")
          .forEach((node) => {
            const target = Number(node.dataset.count || 0);
            const state = { value: 0 };
            gsap.to(state, {
              value: target,
              duration: 0.85,
              ease: "power2.out",
              onUpdate: () => {
                node.textContent = String(Math.round(state.value));
              },
            });
          });

        if (cloud) {
          gsap.to(cloud, {
            x: 4,
            duration: 1.9,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        }
        if (sun) {
          gsap.to(sun, {
            rotate: 360,
            duration: 16,
            repeat: -1,
            ease: "none",
          });
        }
        if (glow) {
          gsap.to(glow, {
            scale: 1.22,
            opacity: 0.5,
            duration: 1.3,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        }
        drops.forEach((drop, index) => {
          gsap.fromTo(
            drop,
            { y: -6, opacity: 0.9 },
            {
              y: 26,
              opacity: 0,
              duration: 0.75 + (index % 3) * 0.12,
              repeat: -1,
              ease: "power1.in",
              delay: index * 0.11,
            },
          );
        });
        winds.forEach((wind, index) => {
          gsap.fromTo(
            wind,
            { x: -18, opacity: 0 },
            {
              x: 64,
              opacity: 0.75,
              duration: 1.5 + index * 0.2,
              repeat: -1,
              ease: "sine.inOut",
              delay: index * 0.3,
            },
          );
        });
      }

      if (step === 2 && plantChips.length > 0) {
        gsap.fromTo(
          plantChips,
          { opacity: 0, y: 16, scale: 0.92 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            stagger: 0.1,
            ease: "back.out(1.6)",
            clearProps: "transform",
          },
        );
        gsap.to(plantChips, {
          y: -3,
          duration: 1.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          stagger: 0.14,
          delay: 0.55,
        });
      }

      if (step === 3 && addCard) {
        gsap.fromTo(
          addCard,
          { opacity: 0, y: 16, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            ease: "back.out(1.5)",
            clearProps: "transform",
          },
        );
        if (addIcon) {
          gsap.to(addIcon, {
            rotate: 90,
            duration: 2.2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        }
        addDot.forEach((dot, index) => {
          gsap.to(dot, {
            scale: 1.55,
            opacity: 0.25,
            duration: 1.1,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: index * 0.18,
          });
        });
      }

      if (step === 4 && locCard) {
        gsap.fromTo(
          locCard,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
        radars.forEach((ring, index) => {
          gsap.fromTo(
            ring,
            { scale: 0.55, opacity: 0.85 },
            {
              scale: 2.4,
              opacity: 0,
              duration: 1.8,
              repeat: -1,
              ease: "power1.out",
              delay: index * 0.55,
            },
          );
        });
        if (pin) {
          gsap.from(pin, {
            y: -10,
            duration: 0.55,
            ease: "bounce.out",
          });
        }
      }
    }, root);

    return () => {
      ctx.revert();
    };
  }, [step, weatherKind]);

  const topPlants = plants.slice(0, 3);
  const weatherIcons = {
    clear: Sun,
    partly: CloudSun,
    overcast: Cloud,
    rain: CloudRain,
  } as const;
  const WeatherIcon = weatherIcons[weatherKind];

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {step === 0 ? (
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap gap-2 sm:inset-x-4 sm:bottom-4">
          {[
            { label: "BMKG", icon: CloudSun },
            { label: "Katalog", icon: Sprout },
            { label: "ADM4", icon: MapPin },
          ].map(({ label, icon: Icon }) => (
            <span
              key={label}
              className="sim-chip app-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold text-[#2B2B2B]"
            >
              <Icon aria-hidden="true" size={13} className="text-[#4B6B00]" />
              {label}
            </span>
          ))}
        </div>
      ) : null}

      {step === 1 ? (
        <div className="sim-weather-card absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-3 rounded-[20px] border border-white/15 bg-[#0b120e]/80 p-3 text-white shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:max-w-[560px] sm:gap-4 sm:p-3.5">
          <div className="sim-weather-scene relative flex h-14 w-14 shrink-0 items-center justify-center">
            <span className="sim-weather-glow absolute h-12 w-12 rounded-full bg-[#8BD267]/20 blur-md" />
            <WeatherIcon
              aria-hidden="true"
              size={38}
              className={`relative ${
                weatherKind === "clear"
                  ? "sim-weather-sun text-[#FFD08A]"
                  : weatherKind === "rain"
                    ? "sim-weather-cloud text-[#dbe8f0]"
                    : "sim-weather-cloud text-[#e9f0e6]"
              }`}
            />
            {weatherKind === "rain"
              ? [15, 23, 31, 39, 47].map((left) => (
                  <span
                    key={left}
                    className="sim-drop absolute bottom-2 h-2 w-[2px] rounded-full bg-[#8BD267]"
                    style={{ left: `${left}px` }}
                  />
                ))
              : null}
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className="sim-wind absolute bottom-3 left-0 h-[1.5px] w-6 rounded-full bg-white/40"
                style={{ top: `${18 + index * 9}px` }}
              />
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-mono text-[9px] tracking-[0.14em] text-[#8BD267] uppercase">
              Cuaca BMKG
            </p>
            <p className="mt-1 truncate text-sm font-semibold">
              {current ? capitalize(current.description) : "Data cuaca"}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-white/50">
              {current?.location || regionTitle}
            </p>
          </div>

          <div className="grid w-full grid-cols-4 gap-1.5 sm:w-auto sm:min-w-[232px]">
            {[
              {
                label: "Suhu",
                value: current ? Math.round(current.temp) : null,
                suffix: "°C",
              },
              {
                label: "Lembap",
                value: current ? Math.round(current.humidity) : null,
                suffix: "%",
              },
              {
                label: "Angin",
                value: current ? Math.round(current.wind) : null,
                suffix: " km/j",
              },
              {
                label: "Hujan",
                value: null,
                text: formatRain(current?.rain ?? null),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="sim-metric rounded-[12px] bg-white/[0.06] px-2 py-1.5"
              >
                <p className="text-[9px] text-white/50">{item.label}</p>
                <p className="mt-0.5 font-mono text-[12px] font-semibold text-white">
                  {item.value !== null && item.value !== undefined ? (
                    <>
                      <span className="sim-count" data-count={item.value}>
                        {item.value}
                      </span>
                      {item.suffix}
                    </>
                  ) : (
                    item.text ?? "—"
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap gap-2 sm:inset-x-4 sm:bottom-4">
          {topPlants.length > 0 ? (
            topPlants.map((plant) => (
              <span
                key={plant.id ?? plant.slug}
                className="sim-plant-chip app-glass-pill flex items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5"
              >
                <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full bg-[#EBF4D3]">
                  <PlantPhoto
                    src={plant.image}
                    alt={plant.name}
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="text-[11px] font-semibold text-[#2B2B2B]">
                  {plant.name}
                </span>
                <span className="rounded-full bg-[#E7F2D4] px-2 py-0.5 text-[9px] font-semibold text-[#4B6B00]">
                  {plant.score === null ? "—" : `${plant.score}%`}
                </span>
              </span>
            ))
          ) : (
            <span className="sim-plant-chip app-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold text-[#2B2B2B]">
              <Sprout aria-hidden="true" size={13} className="text-[#4B6B00]" />
              Katalog tanaman
            </span>
          )}
        </div>
      ) : null}

      {step === 3 ? (
        <div className="absolute inset-x-0 bottom-4 flex justify-center">
          <div className="sim-add-card app-glass-pill flex items-center gap-3 rounded-[22px] px-4 py-3">
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
              <span className="sim-add-dot absolute inset-0 rounded-full border border-[#8BD267]/60" />
              <span className="sim-add-plus flex h-9 w-9 items-center justify-center rounded-full bg-[#0A0A0A] text-white">
                <Plus aria-hidden="true" size={16} />
              </span>
            </span>
            <span>
              <span className="block text-[11px] font-semibold text-[#171717]">
                Tambah tanaman baru
              </span>
              <span className="block text-[10px] text-[#8A928B]">
                Cari &amp; tambahkan lewat katalog
              </span>
            </span>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="absolute inset-x-3 bottom-3 flex justify-center sm:inset-x-4 sm:bottom-4">
          <div className="sim-loc-card relative flex items-center gap-3 rounded-[22px] border border-white/15 bg-[#0b120e]/80 px-4 py-3 text-white shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-md">
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
              <span className="sim-radar absolute inset-0 rounded-full border border-[#8BD267]/70" />
              <span className="sim-radar absolute inset-0 rounded-full border border-[#8BD267]/50" />
              <span className="sim-pin relative flex h-7 w-7 items-center justify-center rounded-full bg-[#8BD267] text-[#0E1511]">
                <MapPin aria-hidden="true" size={14} />
              </span>
            </span>
            <span className="min-w-0">
              <span className="block max-w-[220px] truncate text-[12px] font-semibold">
                {regionTitle}
              </span>
              <span className="block truncate font-mono text-[9px] text-[#8BD267]">
                adm4: {adm4 || "—"}
              </span>
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
