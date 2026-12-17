"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleAlert,
  CloudRain,
  Droplets,
  Menu,
  ScanLine,
  Thermometer,
  Wind,
  X,
} from "lucide-react";
import {
  FAQS,
  HERO_CHAPTER_PREVIEWS,
  NAV_LINKS,
  PEST_CLASSES,
  PEST_STATS,
  RAIL_CHAPTERS,
  SPECIMENS,
  STEPS,
  WEATHER_SAMPLE,
} from "./landing-content";
import type { WorldController } from "./world/engine";

type Phase = "loading" | "ready" | "fallback";

const primaryButton =
  "focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0A0A0A] px-6 py-3 text-[12px] font-semibold text-white transition hover:bg-[#1B2A10] disabled:opacity-50";
const secondaryButton =
  "focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#D8D8D2] bg-white/85 px-6 py-3 text-[12px] font-semibold text-[#1A1A1A] backdrop-blur-sm transition hover:border-[#B9C9A6] hover:text-[#3F7D26]";

function WeatherIcon({
  kind,
}: {
  kind: (typeof WEATHER_SAMPLE)[number]["icon"];
}) {
  if (kind === "temp") return <Thermometer aria-hidden="true" size={15} />;
  if (kind === "humidity") return <Droplets aria-hidden="true" size={15} />;
  if (kind === "wind") return <Wind aria-hidden="true" size={15} />;
  return <CloudRain aria-hidden="true" size={15} />;
}

function SpecRow({
  label,
  reading,
  ideal,
  ok,
}: {
  label: string;
  reading: string;
  ideal: string;
  ok: boolean;
}) {
  return (
    <div className="rounded-xl border border-[#EEF0EB] bg-[#FCFCFA] px-3.5 py-3">
      <p className="font-mono text-[9px] font-medium tracking-[0.14em] text-[#8A928B] uppercase">
        {label}
      </p>
      <div className="mt-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#1B1B1B]">
          {reading}
        </span>
        <span
          className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
            ok ? "text-[#1F7A44]" : "text-[#B7791F]"
          }`}
        >
          {ok ? (
            <Check aria-hidden="true" size={11} />
          ) : (
            <CircleAlert aria-hidden="true" size={11} />
          )}
          {ok ? "Dalam rentang" : "Di luar rentang"}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-[#6B746D]">Ideal {ideal}</p>
    </div>
  );
}

export function LandingExperience() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<WorldController | null>(null);
  const selectedRef = useRef(0);
  const stepRef = useRef(0);

  const [activeChapter, setActiveChapter] = useState(0);
  const [selectedPlant, setSelectedPlant] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0);
  const [showLoader, setShowLoader] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const specimen = SPECIMENS[selectedPlant];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(".landing-reveal"),
    );
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.12 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let controller: WorldController | null = null;
    const loaderTimeout = window.setTimeout(() => {
      if (!cancelled) {
        setPhase((current) => (current === "loading" ? "fallback" : current));
      }
    }, 6000);

    import("./world/engine")
      .then(({ createLandingWorld }) => {
        if (cancelled) return null;
        return createLandingWorld(canvas, {
          onProgress: (ratio) => {
            if (!cancelled) setProgress(ratio);
          },
          onReady: () => {
            if (!cancelled) {
              setProgress(1);
              setPhase("ready");
            }
          },
          onFallback: () => {
            if (!cancelled) setPhase("fallback");
          },
          onChapterChange: (chapter) => {
            if (!cancelled) setActiveChapter(chapter);
          },
        });
      })
      .then((created) => {
        if (!created) return;
        if (cancelled) {
          created.dispose();
          return;
        }
        controller = created;
        controllerRef.current = created;
        created.setSpecimen(selectedRef.current);
        created.setActiveStep(stepRef.current);
      })
      .catch((error) => {
        console.error("[AkuTani] Dunia 3D gagal dimuat", error);
        if (!cancelled) setPhase("fallback");
      })
      .finally(() => {
        if (!cancelled) window.clearTimeout(loaderTimeout);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(loaderTimeout);
      controller?.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (phase === "loading") return;
    const timer = window.setTimeout(() => setShowLoader(false), 620);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  function selectPlant(index: number) {
    setSelectedPlant(index);
    selectedRef.current = index;
    controllerRef.current?.setSpecimen(index);
  }

  function selectStep(index: number) {
    setActiveStep(index);
    stepRef.current = index;
    controllerRef.current?.setActiveStep(index);
  }

  const rootClass = [
    "landing-root relative min-h-screen text-[#171717] selection:bg-[#E7F2D4] selection:text-[#16240F]",
    phase === "ready" ? "world-ready" : "",
    phase === "fallback" ? "landing-fallback" : "",
    reducedMotion ? "landing-reduced" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClass}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="landing-canvas pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      <div
        className="landing-grain pointer-events-none fixed inset-0 z-[1]"
        aria-hidden="true"
      />
      <div
        className="landing-vignette pointer-events-none fixed inset-0 z-[1]"
        aria-hidden="true"
      />

      {showLoader ? (
        <div
          className="landing-preloader fixed inset-0 z-[70] flex items-center justify-center bg-[#F7F7F5]"
          data-leaving={phase !== "loading"}
          role="status"
          aria-live="polite"
        >
          <div className="flex w-[min(320px,calc(100vw-48px))] flex-col items-center gap-5">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt=""
                width={44}
                height={44}
                priority
                className="h-10 w-10 object-contain"
              />
              <span className="text-lg font-bold tracking-tight text-[#0A0A0A]">
                AkuTani
              </span>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B6B6B]">
              Menyiapkan lahan
            </p>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#E7E8E0]">
              <div
                className="h-full rounded-full bg-[#3F7D26] transition-[width] duration-300 ease-out"
                style={{
                  width: `${Math.max(10, Math.round(progress * 100))}%`,
                }}
              />
            </div>
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#8A928B]">
              {Math.round(progress * 100)}% · IKLIM · TANAMAN · PRESISI
            </p>
          </div>
        </div>
      ) : null}
      <noscript>
        <style>{`.landing-preloader{display:none!important}.landing-reveal{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      <header className="fixed inset-x-0 top-0 z-40 pt-3">
        <div className="relative z-10 mx-auto flex h-14 w-full max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="#beranda"
            aria-label="AkuTani, kembali ke pembuka"
            className="landing-glass-pill focus-ring flex shrink-0 items-center gap-2 rounded-full py-1.5 pl-2 pr-3.5"
          >
            <Image
              src="/logo.png"
              alt=""
              width={34}
              height={34}
              priority
              className="h-8 w-8 object-contain"
            />
            <span className="text-[14px] font-bold tracking-tight text-[#0A0A0A]">
              AkuTani
            </span>
          </Link>

          <nav
            aria-label="Navigasi landing"
            className="landing-glass-pill hidden items-center gap-0.5 rounded-full p-1 lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.chapter === 6
                  ? activeChapter >= 6
                  : activeChapter === link.chapter;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "true" : undefined}
                  className={`focus-ring rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? "bg-[#0A0A0A] text-white shadow-[0_2px_6px_rgba(10,10,10,0.16)]"
                      : "text-[#4E5A52] hover:bg-white/55 hover:text-[#1B1B1B]"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="landing-glass-pill flex items-center gap-1 rounded-full p-1 pl-2.5">
            <Link
              href="/login"
              className="focus-ring hidden rounded-full px-2.5 py-1.5 text-[12px] font-medium text-[#2E3B33] transition hover:text-[#3F7D26] sm:inline-flex"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A] px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#1B2A10] sm:text-xs"
            >
              Daftar
              <ArrowRight aria-hidden="true" size={12} />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              aria-controls="landing-mobile-menu"
              className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/45 text-[#1A1A1A] transition hover:border-[#B9C9A6] lg:hidden"
            >
              {menuOpen ? (
                <X aria-hidden="true" size={16} />
              ) : (
                <Menu aria-hidden="true" size={16} />
              )}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="mx-auto mt-2 w-full max-w-[1320px] px-4 sm:px-6 lg:hidden">
            <div
              id="landing-mobile-menu"
              className="landing-glass-pill rounded-[22px] p-2.5"
            >
              <nav aria-label="Navigasi landing seluler" className="grid gap-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-[#1A1A1A] transition hover:bg-white/60"
                  >
                    {link.label}
                    <ArrowUpRight
                      aria-hidden="true"
                      size={14}
                      className="text-[#8A928B]"
                    />
                  </a>
                ))}
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1.5 flex items-center justify-between rounded-xl border border-white/70 bg-white/55 px-3 py-2.5 text-sm font-medium text-[#1A1A1A]"
                >
                  Masuk akun
                </Link>
              </nav>
            </div>
          </div>
        ) : null}
      </header>

      <nav
        aria-label="Bab dunia"
        className={`fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 transition-opacity duration-300 md:flex ${
          activeChapter >= 6 ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        {RAIL_CHAPTERS.map((chapter, index) => {
          const active = activeChapter === index;
          return (
            <a
              key={chapter.id}
              href={chapter.href}
              title={`${chapter.short} — ${chapter.label}`}
              aria-label={`${chapter.short} — ${chapter.label}`}
              aria-current={active ? "true" : undefined}
              className={`focus-ring flex h-7 min-w-7 items-center justify-center rounded-full border px-2 font-mono text-[9px] font-medium tracking-[0.08em] transition ${
                active
                  ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                  : "border-[#E7E8E0] bg-[#F7F7F5]/80 text-[#6B6B6B] backdrop-blur hover:border-[#B9C9A6] hover:text-[#3F7D26]"
              }`}
            >
              {chapter.short}
            </a>
          );
        })}
      </nav>

      <main className="relative z-10">
        <section
          id="beranda"
          data-world-waypoint="0"
          className="relative flex min-h-[100svh] flex-col px-5 pb-8 pt-24 sm:px-8 sm:pt-28"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_52%_36%_at_50%_42%,rgba(247,247,245,0.6)_0%,rgba(247,247,245,0.22)_58%,rgba(247,247,245,0)_100%)]"
          />

          <div className="relative mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-center text-center">
            <div className="relative flex w-full flex-col items-center rounded-[28px] bg-[#F7F7F5]/72 px-4 py-7 backdrop-blur-[3px] sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
              <span
                className="landing-hero-enter inline-flex items-center gap-2 rounded-full border border-[#D9E4C9] bg-white/75 px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#4B6B00] backdrop-blur-sm"
                style={{ animationDelay: "0.05s" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#7C9C3C]" />
                Integrasi Data Cuaca BMKG · ADM4
              </span>

              <h1
                className="landing-hero-enter mt-7 w-full max-w-[820px] text-balance text-[clamp(2.5rem,6vw,3.5rem)] font-bold leading-[0.98] tracking-[-0.035em] text-[#0A0A0A]"
                style={{ animationDelay: "0.12s" }}
              >
                Baca iklimnya.
                <span className="block text-[#4B6B00]">Pilih tanamannya.</span>
              </h1>

              <p
                className="landing-hero-enter mt-5 w-full max-w-[560px] text-pretty text-[14px] leading-relaxed text-[#4A4A4A] sm:text-[15px]"
                style={{ animationDelay: "0.2s" }}
              >
                AkuTani mencocokkan prakiraan cuaca BMKG di desa Anda dengan
                kebutuhan agronomis tiap komoditas—sebelum benih pertama masuk
                ke tanah.
              </p>

              <div
                className="landing-hero-enter mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center"
                style={{ animationDelay: "0.28s" }}
              >
                <Link href="/register" className={primaryButton}>
                  Cek kecocokan lahan
                  <ArrowRight aria-hidden="true" size={15} strokeWidth={1.75} />
                </Link>
                <a href="#cara-kerja" className={secondaryButton}>
                  Lihat cara kerjanya
                </a>
              </div>

              <div
                className="landing-hero-enter mt-12 flex flex-col items-center gap-5 sm:mt-14"
                style={{ animationDelay: "0.38s" }}
              >
                <span className="flex items-center gap-2.5 rounded-full border border-white/60 bg-[#F7F7F5]/72 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[#3E4A41] backdrop-blur-sm">
                  Gulir untuk masuk ke lahan
                  <span className="landing-scroll-track">
                    <i />
                  </span>
                </span>

                <div className="hidden w-full max-w-[1040px] gap-3 md:grid md:grid-cols-2 lg:grid-cols-4">
                  {HERO_CHAPTER_PREVIEWS.map((preview) => (
                    <a
                      key={preview.number}
                      href={preview.href}
                      className="focus-ring group rounded-2xl border border-[#E7E8E0]/90 bg-white/70 p-4 text-left backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#CFE3AE] hover:bg-white/85"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[9px] font-medium tracking-[0.14em] text-[#4B6B00]">
                          {preview.number}
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          size={13}
                          className="text-[#8A928B] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#3F7D26]"
                        />
                      </div>
                      <p className="mt-2 text-[13px] font-semibold text-[#1A1A1A]">
                        {preview.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#6B746D]">
                        {preview.description}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="meja-uji"
          data-world-waypoint="1"
          className="relative px-5 py-24 sm:px-8 lg:py-20"
        >
          <div className="mx-auto flex w-full max-w-[1120px] flex-col">
            <div className="landing-reveal w-full max-w-[480px] rounded-[26px] border border-[#E7E8E0]/90 bg-[#F7F7F5]/90 p-6 shadow-[0_1px_2px_rgba(31,42,36,0.04)] backdrop-blur-md sm:p-7">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4B6B00]">
                Bab 01 — Meja Uji Tumbuh
              </p>
              <h2 className="mt-4 text-[clamp(2rem,4vw,2.75rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#0A0A0A]">
                Bukan menebak.
                <span className="block text-[#4B6B00]">Mencocokkan.</span>
              </h2>
              <p className="mt-4 max-w-[430px] text-sm leading-relaxed text-[#5E5E5E]">
                Setiap komoditas punya rentang suhu dan kelembapan sendiri. Di
                meja uji, kebutuhan tanaman dibandingkan dengan kondisi
                lahan—apa yang sudah sesuai dan apa yang perlu naungan terlihat
                sebelum menanam.
              </p>

              <div
                className="mt-6 flex flex-wrap gap-2"
                role="group"
                aria-label="Pilih spesimen tanaman"
              >
                {SPECIMENS.map((item, index) => {
                  const active = selectedPlant === index;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectPlant(index)}
                      aria-pressed={active}
                      className={`focus-ring rounded-full border px-3.5 py-1.5 text-[11px] font-medium transition ${
                        active
                          ? "border-[#2E4A32] bg-[#2E4A32] text-white"
                          : "border-[#E7E8E0] bg-white text-[#5B665F] hover:border-[#CFE3AE] hover:text-[#2E4A32]"
                      }`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl border border-[#E7E8E0] bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[15px] font-semibold tracking-tight text-[#171A16]">
                      {specimen.name}
                    </p>
                    <p className="mt-0.5 text-[11px] italic text-[#7C9C3C]">
                      {specimen.scientificName}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      specimen.ok
                        ? "bg-[#E7F2D4] text-[#4B6B00]"
                        : "bg-[#FDF3DE] text-[#8A5B00]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        specimen.ok ? "bg-[#6FA43A]" : "bg-[#C4A03A]"
                      }`}
                    />
                    {specimen.status}
                  </span>
                </div>

                <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                  <SpecRow
                    label="Suhu contoh"
                    reading={`${specimen.sampleTemp}°C`}
                    ideal={`${specimen.temp[0]}–${specimen.temp[1]}°C`}
                    ok={
                      specimen.sampleTemp >= specimen.temp[0] &&
                      specimen.sampleTemp <= specimen.temp[1]
                    }
                  />
                  <SpecRow
                    label="Kelembapan"
                    reading={`${specimen.sampleHum}% RH`}
                    ideal={`${specimen.humidity[0]}–${specimen.humidity[1]}%`}
                    ok={
                      specimen.sampleHum >= specimen.humidity[0] &&
                      specimen.sampleHum <= specimen.humidity[1]
                    }
                  />
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-[#6B6B6B]">
                  {specimen.note}
                </p>
              </div>

              <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-[#8A928B]">
                Ilustrasi data contoh · Profil GBIF + FAO ECOCROP
              </p>
            </div>

            <div className="landing-reveal mt-6 grid gap-3 sm:grid-cols-3">
              {SPECIMENS.map((item, index) => {
                const active = selectedPlant === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-live-card
                    onClick={() => selectPlant(index)}
                    aria-pressed={active}
                    aria-label={`Pilih spesimen ${item.name}`}
                    className={`focus-ring group relative flex flex-col overflow-hidden rounded-[22px] border bg-[#0E1511] text-left transition ${
                      active
                        ? "border-[#7C9C3C] ring-2 ring-[#7C9C3C]/30"
                        : "border-[#E5E7E1]/80 hover:border-[#CFE3AE]"
                    }`}
                  >
                    <div
                      data-live-view={index}
                      className="live-frame-bg relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9]"
                    >
                      <canvas
                        data-live-canvas
                        aria-hidden="true"
                        className="absolute inset-0 block h-full w-full"
                      />
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A]/70 px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] text-white/90 backdrop-blur-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#8BD267]" />
                        LIVE
                      </span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0E1511]/80 via-[#0E1511]/20 to-transparent"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-0.5 bg-[#0E1511] px-4 py-2.5 text-white">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[14px] font-semibold tracking-tight">
                          {item.name}
                        </span>
                        <span className="font-mono text-[9px] tracking-[0.1em] text-white/60">
                          {item.temp[0]}–{item.temp[1]}°C
                        </span>
                      </div>
                      <span className="text-[10px] italic text-white/55">
                        {item.scientificName}
                      </span>
                      <p className="mt-1 line-clamp-1 text-[11px] leading-relaxed text-white/72">
                        {item.shortDescription}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="iklim-lokal"
          data-world-waypoint="2"
          className="relative flex items-center px-5 py-24 sm:px-8 lg:min-h-[100svh] lg:py-28"
        >
          <div className="mx-auto flex w-full max-w-[1120px] justify-end">
            <div className="landing-reveal w-full max-w-[480px] rounded-[26px] border border-[#E7E8E0]/90 bg-[#F7F7F5]/91 p-6 shadow-[0_1px_2px_rgba(31,42,36,0.04)] backdrop-blur-md sm:p-7">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#3F7D26]">
                Bab 02 — Iklim Lokal
              </p>
              <h2 className="mt-4 text-[clamp(2rem,4vw,2.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#0A0A0A]">
                Cuaca di lahanmu,
                <span className="block text-[#2E4A32]">
                  bukan rata-rata kota.
                </span>
              </h2>
              <p className="mt-4 max-w-[430px] text-sm leading-relaxed text-[#5E5E5E]">
                Prakiraan BMKG diambil berdasarkan kode wilayah ADM4—dari
                provinsi sampai desa. Suhu, kelembapan, angin, dan curah hujan
                menjadi bahan perbandingan; data yang kosong ditandai, tidak
                ditebak.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                {WEATHER_SAMPLE.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-[#E7E8E0] bg-white px-4 py-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-[#6B746D]">
                        {metric.label}
                      </span>
                      <span className="text-[#4B6B00]">
                        <WeatherIcon kind={metric.icon} />
                      </span>
                    </div>
                    <p className="mt-3 text-[21px] font-semibold leading-none tracking-[-0.03em] text-[#1B1B1B]">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#F3F8E8] px-3.5 py-3 text-[11px] leading-relaxed text-[#4B6B00]">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7C9C3C]" />
                <span>
                  Ilustrasi respons BMKG · adm4 35.79.02.2001 · Data yang belum
                  tersedia ditandai sebagai data terbatas.
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="pindai-hama"
          data-world-waypoint="3"
          className="relative flex items-center px-5 py-24 sm:px-8 lg:min-h-[100svh] lg:py-28"
        >
          <div className="mx-auto flex w-full max-w-[1120px] justify-end">
            <div className="landing-reveal w-full max-w-[520px] rounded-[26px] border border-[#E7E8E0]/90 bg-[#F7F7F5]/92 p-6 shadow-[0_1px_2px_rgba(31,42,36,0.04)] backdrop-blur-md sm:p-7">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#3F7D26]">
                Bab 03 — Pindai Hama
              </p>
              <h2 className="mt-4 text-[clamp(1.9rem,3.7vw,2.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#0A0A0A]">
                Foto daunnya.
                <span className="block text-[#4B6B00]">Temukan hamanya.</span>
              </h2>
              <p className="mt-3.5 max-w-[470px] text-sm leading-relaxed text-[#5E5E5E]">
                Model YOLO11n membaca foto tanaman, menggambar kotak deteksi,
                dan memberi confidence untuk tiap objek. Hasilnya dipetakan ke
                katalog hama—lengkap dengan saran pengendalian organik dan
                kimia.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PEST_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[#E7E8E0] bg-white px-3 py-2.5"
                  >
                    <p className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-[#6B746D]">
                      {stat.label}
                    </p>
                    <p className="mt-1.5 text-[18px] font-semibold leading-none tracking-[-0.03em] text-[#1B1B1B]">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {PEST_CLASSES.map((item) => (
                  <span
                    key={item.name}
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                      item.isPest
                        ? "border-[#DCEAC0] bg-[#F3F8E8] text-[#4B6B00]"
                        : "border-[#E7E8E0] bg-white text-[#8A928B]"
                    }`}
                  >
                    {item.name}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-[#6B746D]">
                Lebah, cacing tanah, dan tawon dikenali sebagai bukan hama dan
                tidak disarankan dikendalikan dengan pestisida.
              </p>

              <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[#F0E4C8] bg-[#FDF8EC] px-3.5 py-3 text-[10px] leading-relaxed text-[#7A5B12]">
                <CircleAlert
                  aria-hidden="true"
                  size={14}
                  className="mt-0.5 shrink-0 text-[#8A5B00]"
                />
                <span>
                  Model provisional · dilatih pada AgroPest-12 (12 kelas fauna),
                  belum diuji menyeluruh pada foto ponsel lapangan. Bukan
                  diagnosis final—verifikasi dengan penyuluh pertanian.
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href="/pindai"
                  className="focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#0A0A0A] px-5 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#1B2A10]"
                >
                  <ScanLine aria-hidden="true" size={14} />
                  Coba pindai hama
                </Link>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#8A928B]">
                  Perlu masuk · 10 scan/menit
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="cara-kerja"
          data-world-waypoint="4"
          className="relative flex items-center px-5 py-24 sm:px-8 lg:min-h-[100svh] lg:py-28"
        >
          <div className="mx-auto flex w-full max-w-[1120px] justify-end">
            <div className="w-full max-w-[540px]">
              <div className="landing-reveal mb-5 max-w-[460px]">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4B6B00]">
                  Bab 04 — Cara Kerja
                </p>
                <h2 className="mt-4 text-[clamp(2rem,4vw,2.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#0A0A0A]">
                  Empat langkah dari
                  <span className="block text-[#4B6B00]">
                    alamat ke keputusan.
                  </span>
                </h2>
              </div>

              <div
                className="landing-reveal space-y-2.5"
                role="group"
                aria-label="Tahapan cara kerja AkuTani"
              >
                {STEPS.map((step, index) => {
                  const active = activeStep === index;
                  return (
                    <button
                      key={step.number}
                      type="button"
                      onClick={() => selectStep(index)}
                      onMouseEnter={() => {
                        if (!("ontouchstart" in window)) selectStep(index);
                      }}
                      onFocus={() => selectStep(index)}
                      aria-pressed={active}
                      className={`focus-ring flex w-full items-start gap-4 rounded-2xl border p-4 text-left backdrop-blur-md transition sm:p-5 ${
                        active
                          ? "border-[#7C9C3C] bg-[#F3F8E8]/95 shadow-[0_8px_20px_rgba(20,40,25,0.06)]"
                          : "border-[#E7E8E0]/90 bg-[#F7F7F5]/88 hover:border-[#CFE3AE] hover:bg-white/90"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                          active
                            ? "bg-[#2E4A32] text-white"
                            : "bg-[#EAF3DC] text-[#3F5A1E]"
                        }`}
                      >
                        {step.number}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold tracking-tight text-[#1A1A1A]">
                            {step.title}
                          </span>
                          <span className="rounded-full border border-[#E0E0DA] bg-white/80 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#6B6B6B]">
                            {step.tag}
                          </span>
                        </span>
                        <span className="mt-1 block text-[12px] leading-relaxed text-[#5E5E5E]">
                          {step.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section
          id="penutup"
          data-world-waypoint="5"
          className="relative flex min-h-[100svh] items-center justify-center px-5 py-24 sm:px-8"
        >
          <div className="landing-reveal w-full max-w-[640px] rounded-[28px] border border-[#E7E8E0]/90 bg-[#F7F7F5]/84 p-7 text-center shadow-[0_12px_40px_rgba(31,42,36,0.08)] backdrop-blur-md sm:p-10">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4B6B00]">
              Bab 05 — Saatnya Menanam
            </p>
            <h2 className="mx-auto mt-4 max-w-[520px] text-[clamp(1.9rem,4.2vw,2.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#0A0A0A]">
              Musim ini dimulai dari satu keputusan.
            </h2>
            <p className="mx-auto mt-4 max-w-[500px] text-sm leading-relaxed text-[#5E5E5E]">
              Tandai lokasi lahanmu, biarkan AkuTani membaca iklim setempat,
              lalu pilih komoditas yang paling selaras—bukan yang paling ramai
              di pasaran.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/register" className={primaryButton}>
                Mulai cek lahan
                <ArrowRight aria-hidden="true" size={15} strokeWidth={1.75} />
              </Link>
              <Link href="/login" className={secondaryButton}>
                Masuk akun
              </Link>
            </div>
            <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#6B746D]">
              Gratis · 2 langkah · Data BMKG per desa
            </p>
          </div>
        </section>

        <section
          id="faq"
          data-world-waypoint="6"
          className="relative z-10 border-t border-[#E7E8E0] bg-[#F7F7F5] px-5 py-24 sm:px-8 sm:py-32"
        >
          <div className="mx-auto w-full max-w-[860px]">
            <div className="text-center">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4B6B00]">
                Pertanyaan Umum
              </p>
              <h2 className="mt-4 text-[26px] font-bold leading-tight tracking-tight text-[#0A0A0A] sm:text-[34px]">
                Pertanyaan yang sering diajukan
              </h2>
              <p className="mx-auto mt-4 max-w-[540px] text-[13px] leading-relaxed text-[#6B6B6B]">
                Informasi ringkas mengenai sumber data cuaca BMKG, pemetaan
                lokasi lahan, dan perhitungan kecocokan tanaman.
              </p>
            </div>

            <div className="mt-12 space-y-3">
              {FAQS.map((faq, index) => (
                <details
                  key={faq.question}
                  open={index === 0}
                  className="landing-reveal group rounded-xl border border-[#E7E8E0] bg-white px-5 py-5 sm:px-6"
                >
                  <summary className="focus-ring flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm text-[13px] font-semibold text-[#1A1A1A] [&::-webkit-details-marker]:hidden">
                    <span>{faq.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      size={16}
                      className="shrink-0 text-[#6B6B6B] transition group-open:rotate-180"
                    />
                  </summary>
                  <p className="mt-3 max-w-[720px] text-[12px] leading-relaxed text-[#5E5E5E] sm:text-[13px]">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[#E7E8E0] bg-[#F7F7F5] px-5 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-[320px]">
              <Link
                href="#beranda"
                className="focus-ring inline-flex items-center gap-2 rounded-lg"
              >
                <Image
                  src="/logo.png"
                  alt=""
                  width={34}
                  height={34}
                  className="h-8 w-8 object-contain"
                />
                <span className="text-[15px] font-bold tracking-tight text-[#0A0A0A]">
                  AkuTani
                </span>
              </Link>
              <p className="mt-3 text-[12px] leading-relaxed text-[#6B6B6B]">
                Platform pencocokan tanaman dengan iklim lokal—dari prakiraan
                BMKG per desa hingga keputusan tanam yang lebih terukur.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-12">
              <div>
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8A928B]">
                  Jelajahi
                </p>
                <ul className="mt-3 space-y-2 text-[12px] text-[#5E5E5E]">
                  <li>
                    <a
                      href="#meja-uji"
                      className="transition hover:text-[#3F7D26]"
                    >
                      Meja Uji Tumbuh
                    </a>
                  </li>
                  <li>
                    <a
                      href="#iklim-lokal"
                      className="transition hover:text-[#3F7D26]"
                    >
                      Iklim Lokal
                    </a>
                  </li>
                  <li>
                    <a
                      href="#pindai-hama"
                      className="transition hover:text-[#3F7D26]"
                    >
                      Pindai Hama
                    </a>
                  </li>
                  <li>
                    <a
                      href="#cara-kerja"
                      className="transition hover:text-[#3F7D26]"
                    >
                      Cara Kerja
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="transition hover:text-[#3F7D26]">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8A928B]">
                  Akun
                </p>
                <ul className="mt-3 space-y-2 text-[12px] text-[#5E5E5E]">
                  <li>
                    <Link
                      href="/login"
                      className="transition hover:text-[#3F7D26]"
                    >
                      Masuk
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/register"
                      className="transition hover:text-[#3F7D26]"
                    >
                      Daftar akun
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tanaman"
                      className="transition hover:text-[#3F7D26]"
                    >
                      Katalog tanaman
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8A928B]">
                  Lainnya
                </p>
                <ul className="mt-3 space-y-2 text-[12px] text-[#5E5E5E]">
                  <li>
                    <Link
                      href="/arsitektur"
                      className="transition hover:text-[#3F7D26]"
                    >
                      Arsitektur
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/pindai"
                      className="transition hover:text-[#3F7D26]"
                    >
                      Pindai hama
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#E7E8E0] pt-5 sm:flex-row">
            <p className="text-[11px] text-[#6B6B6B]">
              © 2026 AkuTani — Platform Pencocokan Tanaman &amp; Iklim
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#6B6B6B]">
              Iklim · Tanaman · Presisi
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
