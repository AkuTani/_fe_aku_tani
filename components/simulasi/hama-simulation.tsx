"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowRight, ScanLine } from "lucide-react";
import { AppStage } from "@/components/app-3d/stage";
import { PestDisclaimer } from "@/components/pest-disclaimer";
import { HamaStageOverlay } from "./hama-stage-overlay";
import {
  StepTree,
  useSimulationStep,
  type SimulationStep,
} from "./step-tree";

const STEPS: SimulationStep[] = [
  {
    title: "Sudah ada tanamannya, tapi ada hama",
    summary: "Kenali gejala dan jenis hama.",
    description:
      "Temukan daun yang berlubang, bercak, atau didatangi serangga. Sebelum bertindak, kenali dulu jenis hama yang menyerang tanamanmu.",
  },
  {
    title: "Tidak tahu hama dan cara penanganannya",
    summary: "Lihat deteksi YOLO dan saran awal.",
    description:
      "Model YOLO11n membaca foto, menggambar kotak deteksi, lalu memetakan kelas hama ke saran pengendalian awal.",
  },
  {
    title: "Scan hama sekarang",
    summary: "Pindai foto tanamanmu sendiri.",
    description:
      "Lihat contoh hasil deteksi pada data validasi di bawah, lalu coba pindai foto daunmu sendiri di halaman Pindai.",
  },
];

const DEMO_PESTS = [
  {
    name: "Belalang",
    tag: "Grasshoppers",
    advice:
      "Periksa daun muda yang terpotong; kendalikan secara manual atau dengan perangkap.",
  },
  {
    name: "Ngengat",
    tag: "Moths",
    advice:
      "Pasang perangkap feromon dan bersihkan sisa tanaman yang lembap.",
  },
  {
    name: "Siput",
    tag: "Slugs",
    advice:
      "Kumpulkan secara manual atau gunakan perangkap; kurangi kelembapan berlebih.",
  },
];

const DEMO_SCANS = [
  {
    src: "/simulasi/contoh-deteksi-belalang.jpg",
    alt: "Contoh hasil deteksi hama belalang",
    label: "Contoh 01 · Belalang",
    meta: "Grasshoppers · 0.4–0.9",
  },
  {
    src: "/simulasi/contoh-deteksi-ngengat.jpg",
    alt: "Contoh hasil deteksi hama ngengat dan siput",
    label: "Contoh 02 · Ngengat & siput",
    meta: "Moths 0.8–0.9 · Slugs 0.8",
  },
];

export function HamaSimulation() {
  const { step, playing, selectStep, togglePlay } = useSimulationStep(
    STEPS.length,
    4200,
  );
  const detailRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const scanLineRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const targets = [overlayRef.current, detailRef.current].filter(
      Boolean,
    ) as HTMLElement[];
    if (targets.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      targets,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: "power3.out",
        clearProps: "transform",
      },
    );
    return () => {
      tween.kill();
    };
  }, [step]);

  useEffect(() => {
    const lines = scanLineRefs.current.filter(
      Boolean,
    ) as HTMLSpanElement[];
    if (lines.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (step < 1) {
      gsap.set(lines, { opacity: 0, top: "0%" });
      return;
    }
    const tweens = lines.map((line, index) =>
      gsap.fromTo(
        line,
        { top: "2%", opacity: 0.9 },
        {
          top: "98%",
          duration: 2.6 + index * 0.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: index * 0.35,
        },
      ),
    );
    return () => {
      tweens.forEach((tween) => tween.kill());
      gsap.set(lines, { opacity: 0 });
    };
  }, [step]);

  const overlayText =
    step === 0
      ? "YOLO11n · 12 kelas"
      : step === 1
        ? "Contoh deteksi · 3 kelas"
        : "Simulasi pemindaian";

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start">
      <div className="order-2 lg:order-1">
        <StepTree
          steps={STEPS}
          step={step}
          playing={playing}
          onSelect={selectStep}
          onTogglePlay={togglePlay}
        />
      </div>

      <div className="order-1 space-y-5 lg:order-2">
        <div className="relative overflow-hidden rounded-[26px] border border-[#E7E8E0] bg-[#0c120f] shadow-[0_14px_34px_rgba(31,42,36,0.08)]">
          <AppStage
            variant="scan"
            scanning={step >= 1}
            className="h-[250px] sm:h-[310px] lg:h-[340px]"
          />
          <HamaStageOverlay step={step} />
          <div
            ref={overlayRef}
            className="pointer-events-none absolute top-4 left-4 z-20"
          >
            <span className="app-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-[#2B2B2B]">
              <ScanLine
                aria-hidden="true"
                size={13}
                className="text-[#8BD267]"
              />
              {overlayText}
            </span>
          </div>
        </div>

        <div ref={detailRef} className="app-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="app-eyebrow text-[#4B6B00]">
                Langkah {String(step + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-2 font-serif text-[24px] leading-tight font-medium tracking-[-0.01em] text-[#171717]">
                {STEPS[step].title}
              </h2>
            </div>
            <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3DC] text-[#4B6B00] sm:flex">
              <ScanLine aria-hidden="true" size={17} />
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#5E5E5E]">
            {STEPS[step].description}
          </p>

          <div className="mt-4">
            {step === 0 ? (
              <div className="flex flex-wrap gap-2">
                {DEMO_PESTS.map((pest) => (
                  <span
                    key={pest.name}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E7E8E0] bg-[#F7F7F2] px-3.5 py-2 text-[11px] font-semibold text-[#2B2B2B]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#8BD267]" />
                    {pest.name}
                    <span className="font-mono text-[9px] font-normal text-[#8A928B]">
                      {pest.tag}
                    </span>
                  </span>
                ))}
              </div>
            ) : null}

            {step === 1 ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {DEMO_PESTS.map((pest) => (
                  <div
                    key={pest.name}
                    className="rounded-[18px] border border-[#E7E8E0] bg-[#F7F7F2] p-3.5"
                  >
                    <p className="app-eyebrow text-[#4B6B00]">{pest.tag}</p>
                    <p className="mt-1 text-[13px] font-semibold text-[#171717]">
                      {pest.name}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#6B6B6B]">
                      {pest.advice}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {step === 2 ? (
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/pindai" className="app-btn-primary">
                  Scan hama sekarang
                  <ArrowRight aria-hidden="true" size={14} />
                </Link>
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#8A928B] uppercase">
                  YOLO11n · 12 kelas
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="app-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="app-eyebrow text-[#4B6B00]">Contoh Hasil YOLO</p>
            <span className="font-mono text-[10px] text-[#8A928B]">
              Grasshoppers · Moths · Slugs
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {DEMO_SCANS.map((demo, index) => (
              <figure
                key={demo.src}
                className="overflow-hidden rounded-[20px] border border-[#E7E8E0] bg-[#0E1511]"
              >
                <a
                  href={demo.src}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Buka ${demo.label}`}
                  className="focus-ring relative block aspect-square w-full overflow-hidden"
                >
                  <Image
                    src={demo.src}
                    alt={demo.alt}
                    fill
                    loading="eager"
                    sizes="(min-width: 1024px) 300px, 45vw"
                    className="object-cover"
                  />
                  <span
                    ref={(node) => {
                      scanLineRefs.current[index] = node;
                    }}
                    className="sim-demo-scan pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-[#8BD267] opacity-0 shadow-[0_0_14px_rgba(139,210,103,0.85)]"
                  />
                </a>
                <figcaption className="flex flex-col gap-1 border-t border-white/10 bg-[#0F1713] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                  <span className="truncate text-[11px] font-semibold text-[#F2F4EE]">
                    {demo.label}
                  </span>
                  <span className="truncate font-mono text-[9px] text-[#8BD267]">
                    {demo.meta}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[#8A928B]">
            Contoh output model pada data validasi—bukan foto tanaman milikmu.
          </p>
        </div>

        <PestDisclaimer compact />
      </div>
    </div>
  );
}
