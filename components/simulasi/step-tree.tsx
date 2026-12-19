"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check, Pause, Play, RotateCcw } from "lucide-react";

export type SimulationStep = {
  title: string;
  summary: string;
  description: string;
};

export function useSimulationStep(total: number, interval = 4200) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing || step >= total - 1) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(total - 1, step + 1);
      setStep(next);
      if (next >= total - 1) setPlaying(false);
    }, interval);
    return () => window.clearTimeout(timer);
  }, [interval, playing, step, total]);

  function selectStep(index: number) {
    setPlaying(false);
    setStep(Math.max(0, Math.min(total - 1, index)));
  }

  function togglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (step >= total - 1) setStep(0);
    setPlaying(true);
  }

  return { step, playing, selectStep, togglePlay };
}

export function StepTree({
  steps,
  step,
  playing,
  onSelect,
  onTogglePlay,
}: {
  steps: SimulationStep[];
  step: number;
  playing: boolean;
  onSelect: (index: number) => void;
  onTogglePlay: () => void;
}) {
  const fillRef = useRef<HTMLDivElement>(null);
  const progress = steps.length > 1 ? (step / (steps.length - 1)) * 100 : 100;

  useEffect(() => {
    const element = fillRef.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(element, { height: `${progress}%` });
      return;
    }
    const tween = gsap.to(element, {
      height: `${progress}%`,
      duration: 0.55,
      ease: "power3.out",
      overwrite: true,
    });
    return () => {
      tween.kill();
    };
  }, [progress]);

  return (
    <div className="app-card flex flex-col p-4 sm:p-5 lg:sticky lg:top-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="app-eyebrow text-[#4B6B00]">Alur Panduan</p>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-[#8A928B]">
            {step + 1} / {steps.length}
          </span>
          <button
            type="button"
            onClick={onTogglePlay}
            className="app-glass-pill focus-ring inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold text-[#2B2B2B] transition hover:text-[#3F7D26]"
          >
            {playing ? (
              <Pause aria-hidden="true" size={12} />
            ) : step === steps.length - 1 ? (
              <RotateCcw aria-hidden="true" size={12} />
            ) : (
              <Play aria-hidden="true" size={12} />
            )}
            {playing
              ? "Jeda"
              : step === steps.length - 1
                ? "Ulangi"
                : "Putar simulasi"}
          </button>
        </div>
      </div>

      <ol className="relative mt-4 space-y-1.5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-7 bottom-7 left-[20px] w-[2px] rounded-full bg-[#E7E8E0]"
        >
          <div
            ref={fillRef}
            className="w-full rounded-full bg-[#8BD267]"
            style={{ height: `${progress}%` }}
          />
        </div>

        {steps.map((item, index) => {
          const active = index === step;
          const done = index < step;

          return (
            <li key={item.title} className="relative">
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={active ? "step" : undefined}
                className={`focus-ring group flex w-full items-start gap-3 rounded-[18px] border px-3 py-3 text-left transition ${
                  active
                    ? "border-[#DCEAC0] bg-[#F3F8E8]"
                    : "border-transparent hover:border-[#E7E8E0] hover:bg-[#F7F7F2]"
                }`}
              >
                <span
                  className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition ${
                    active
                      ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                      : done
                        ? "border-[#DCEAC0] bg-[#EAF3DC] text-[#4B6B00]"
                        : "border-[#E7E8E0] bg-white text-[#8A928B]"
                  }`}
                >
                  {done ? (
                    <Check aria-hidden="true" size={14} />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </span>
                <span className="min-w-0 flex-1 pt-0.5">
                  <span
                    className={`block text-[12.5px] leading-snug font-semibold ${
                      active
                        ? "text-[#171717]"
                        : done
                          ? "text-[#2B2B2B]"
                          : "text-[#5E5E5E]"
                    }`}
                  >
                    {item.title}
                  </span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-[#8A928B]">
                    {item.summary}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
