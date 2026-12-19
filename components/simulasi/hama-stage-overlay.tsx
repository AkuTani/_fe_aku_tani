"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const DEMO_PESTS = ["Belalang", "Ngengat", "Siput"];

const DEMO_DETECTIONS = [
  { name: "Belalang", code: "Grasshoppers", confidence: "0.9", value: 90 },
  { name: "Ngengat", code: "Moths", confidence: "0.8", value: 80 },
  { name: "Siput", code: "Slugs", confidence: "0.8", value: 80 },
];

export function HamaStageOverlay({ step }: { step: number }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const pestChips = root.querySelectorAll<HTMLElement>(".sim-pest-chip");
      const detectCard = root.querySelector<HTMLElement>(".sim-detect-card");
      const detectRows = root.querySelectorAll<HTMLElement>(".sim-detect-row");
      const detectBars =
        root.querySelectorAll<HTMLElement>(".sim-detect-bar");
      const scanCard = root.querySelector<HTMLElement>(".sim-scan-card");
      const scanDot = root.querySelector<HTMLElement>(".sim-scan-dot");
      const scanProgress = root.querySelector<HTMLElement>(
        ".sim-scan-progress",
      );

      if (step === 0 && pestChips.length > 0) {
        gsap.fromTo(
          pestChips,
          { opacity: 0, y: 16, scale: 0.9 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            stagger: 0.1,
            ease: "back.out(1.7)",
            clearProps: "transform",
          },
        );
        pestChips.forEach((chip, index) => {
          gsap.to(chip, {
            y: -4,
            rotate: index % 2 === 0 ? 2.5 : -2.5,
            duration: 1.15 + index * 0.2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: 0.55 + index * 0.12,
          });
        });
      }

      if (step === 1 && detectCard) {
        gsap.fromTo(
          detectCard,
          { opacity: 0, y: 16, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
        gsap.fromTo(
          detectRows,
          { opacity: 0, x: -10 },
          {
            opacity: 1,
            x: 0,
            duration: 0.38,
            stagger: 0.1,
            delay: 0.12,
            ease: "power2.out",
            clearProps: "transform",
          },
        );
        detectBars.forEach((bar, index) => {
          const target = Number(bar.dataset.value || 0);
          gsap.fromTo(
            bar,
            { width: "0%" },
            {
              width: `${target}%`,
              duration: 0.85,
              delay: 0.2 + index * 0.12,
              ease: "power2.out",
            },
          );
        });
      }

      if (step === 2 && scanCard) {
        gsap.fromTo(
          scanCard,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
        if (scanDot) {
          gsap.to(scanDot, {
            opacity: 0.25,
            scale: 1.5,
            duration: 0.7,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        }
        if (scanProgress) {
          gsap.fromTo(
            scanProgress,
            { xPercent: -110 },
            {
              xPercent: 310,
              duration: 1.35,
              repeat: -1,
              ease: "power1.inOut",
            },
          );
        }
        gsap.to(scanCard, {
          borderColor: "rgba(139,210,103,0.5)",
          duration: 1.1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, root);

    return () => {
      ctx.revert();
    };
  }, [step]);

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {step === 0 ? (
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap gap-2 sm:inset-x-4 sm:bottom-4">
          {DEMO_PESTS.map((name) => (
            <span
              key={name}
              className="sim-pest-chip inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0b120e]/80 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#E5C07A]" />
              {name}
            </span>
          ))}
        </div>
      ) : null}

      {step === 1 ? (
        <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 sm:max-w-[300px]">
          <div className="sim-detect-card rounded-[20px] border border-white/15 bg-[#0b120e]/85 p-3.5 text-white shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-md">
            <p className="font-mono text-[9px] tracking-[0.14em] text-[#8BD267] uppercase">
              Deteksi YOLO · contoh
            </p>
            <div className="mt-2.5 space-y-2">
              {DEMO_DETECTIONS.map((item) => (
                <div key={item.name} className="sim-detect-row">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-white/90">
                      {item.name}
                      <span className="ml-1.5 font-mono text-[9px] text-white/40">
                        {item.code}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] text-[#8BD267]">
                      {item.confidence}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="sim-detect-bar h-full rounded-full bg-[#8BD267]"
                      data-value={item.value}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="absolute inset-x-3 bottom-3 flex justify-center sm:inset-x-4 sm:bottom-4">
          <div className="sim-scan-card w-full max-w-[340px] rounded-[20px] border border-white/15 bg-[#0b120e]/85 px-4 py-3 text-white shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold">
                <span className="sim-scan-dot h-1.5 w-1.5 rounded-full bg-[#8BD267]" />
                Memindai contoh hama
              </span>
              <span className="font-mono text-[10px] text-[#8BD267]">
                YOLO11n
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="sim-scan-progress h-full w-1/3 rounded-full bg-[#8BD267]" />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
