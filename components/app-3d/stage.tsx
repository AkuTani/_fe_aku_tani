"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type {
  AppStageController,
  AppStageVariant,
  SpecimenInput,
} from "./engine";
import type { AtmosphereInput } from "./climate";

type Phase = "loading" | "ready" | "fallback";

export type AppStageProps = {
  variant: AppStageVariant;
  className?: string;
  atmosphere?: AtmosphereInput;
  specimenIndex?: number;
  specimen?: SpecimenInput;
  scanning?: boolean;
  plotLines?: string[];
};

export function AppStage({
  variant,
  className,
  atmosphere,
  specimenIndex,
  specimen,
  scanning,
  plotLines,
}: AppStageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<AppStageController | null>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const scanSweepRef = useRef<HTMLDivElement>(null);
  const latestAtmosphere = useRef(atmosphere);
  const latestSpecimenIndex = useRef(specimenIndex);
  const latestSpecimen = useRef(specimen);
  const latestScanning = useRef(scanning);
  const latestPlotLines = useRef(plotLines);

  useEffect(() => {
    latestAtmosphere.current = atmosphere;
    latestSpecimenIndex.current = specimenIndex;
    latestSpecimen.current = specimen;
    latestScanning.current = scanning;
    latestPlotLines.current = plotLines;
  });

  const [phase, setPhase] = useState<Phase>("loading");
  const atmosphereKey = atmosphere ? JSON.stringify(atmosphere) : "";
  const specimenKey = specimen ? `${specimen.name}|${specimen.tone}` : "";
  const plotKey = plotLines ? JSON.stringify(plotLines) : "";
  const dark = variant === "scan" || variant === "specimen";

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let cancelled = false;
    let started = false;
    let visible = true;
    let created: AppStageController | null = null;

    const start = () => {
      if (started) return;
      started = true;
      import("./engine")
        .then(({ createAppStage }) => {
          if (cancelled) return null;
          return createAppStage(canvas, {
            variant,
            atmosphere: latestAtmosphere.current,
            specimenIndex: latestSpecimenIndex.current,
            specimen: latestSpecimen.current,
            scanning: latestScanning.current,
            plotLines: latestPlotLines.current,
            callbacks: {
              onReady: () => {
                if (!cancelled) setPhase("ready");
              },
              onFallback: () => {
                if (!cancelled) setPhase("fallback");
              },
            },
          });
        })
        .then((controller) => {
          if (!controller) return;
          if (cancelled) {
            controller.dispose();
            return;
          }
          created = controller;
          controllerRef.current = controller;
          controller.setActive(visible);
          controller.setAtmosphere(latestAtmosphere.current ?? {});
          if (typeof latestSpecimenIndex.current === "number") {
            controller.setSpecimenIndex(latestSpecimenIndex.current);
          }
          if (latestSpecimen.current) {
            controller.setSpecimen(latestSpecimen.current);
          }
          controller.setScanning(Boolean(latestScanning.current));
          if (latestPlotLines.current) {
            controller.setPlotLines(latestPlotLines.current);
          }
        })
        .catch(() => {
          if (!cancelled) setPhase("fallback");
        });
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          visible = entry.isIntersecting;
          if (visible) {
            start();
            created?.setActive(true);
          } else {
            created?.setActive(false);
          }
        },
        { rootMargin: "120px 0px", threshold: 0.01 },
      );
      observer.observe(wrap);
    } else {
      start();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      created?.dispose();
      controllerRef.current = null;
    };
  }, [variant]);

  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    controller.setAtmosphere(
      atmosphereKey ? (JSON.parse(atmosphereKey) as AtmosphereInput) : {},
    );
  }, [atmosphereKey]);

  useEffect(() => {
    controllerRef.current?.setSpecimenIndex(latestSpecimenIndex.current ?? 0);
  }, [specimenIndex]);

  useEffect(() => {
    controllerRef.current?.setSpecimen(latestSpecimen.current ?? null);
  }, [specimenKey]);

  useEffect(() => {
    controllerRef.current?.setScanning(Boolean(latestScanning.current));
  }, [scanning]);

  useEffect(() => {
    controllerRef.current?.setPlotLines(
      plotKey ? (JSON.parse(plotKey) as string[]) : [],
    );
  }, [plotKey]);

  useEffect(() => {
    if (phase !== "ready") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    const sheen = sheenRef.current;
    if (!canvas) return;
    const timeline = gsap.timeline();
    timeline.fromTo(
      canvas,
      { scale: 1.06 },
      { scale: 1, duration: 1.05, ease: "power3.out", clearProps: "transform" },
    );
    if (sheen) {
      timeline.fromTo(
        sheen,
        { xPercent: -140, opacity: 0.85 },
        { xPercent: 140, opacity: 0, duration: 1.15, ease: "power2.inOut" },
        0.04,
      );
    }
    return () => {
      timeline.kill();
      gsap.set(canvas, { clearProps: "transform" });
      if (sheen) gsap.set(sheen, { xPercent: -140, opacity: 0 });
    };
  }, [phase]);

  useEffect(() => {
    if (variant !== "scan") return;
    const sweep = scanSweepRef.current;
    if (!sweep) return;
    if (
      !scanning ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.killTweensOf(sweep);
      gsap.set(sweep, { opacity: 0, top: "0%" });
      return;
    }
    gsap.set(sweep, { opacity: 1, top: "4%" });
    const tween = gsap.fromTo(
      sweep,
      { top: "4%" },
      { top: "96%", duration: 2.2, ease: "none", repeat: -1, yoyo: true },
    );
    return () => {
      tween.kill();
      gsap.set(sweep, { opacity: 0 });
    };
  }, [scanning, variant]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={[
        "relative isolate w-full select-none overflow-hidden",
        dark ? "bg-[#0c120f]" : "bg-[#dde7d6]",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ touchAction: "pan-y" }}
    >
      <div
        className={`app-stage-fallback pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          phase === "ready" ? "opacity-0" : "opacity-100"
        }`}
        style={{
          background: dark
            ? "radial-gradient(120% 95% at 50% 8%, #1b2d23 0%, #0d1511 58%, #070c09 100%)"
            : "linear-gradient(165deg, #93aec0 0%, #cfdcc9 42%, #eef0e8 100%)",
        }}
      >
        <div
          className="app-stage-fallback-glow absolute inset-0 opacity-70"
          style={{
            background: dark
              ? "radial-gradient(60% 60% at 50% 55%, rgba(139,210,103,0.12), transparent 70%)"
              : "radial-gradient(55% 70% at 68% 38%, rgba(255,244,214,0.55), transparent 65%)",
          }}
        />
      </div>

      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
          phase === "ready" ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: dark
            ? "radial-gradient(ellipse at center, rgba(0,0,0,0) 46%, rgba(4,8,6,0.44) 100%)"
            : "radial-gradient(ellipse at center, rgba(10,16,12,0) 55%, rgba(10,16,12,0.16) 100%)",
        }}
      />
      <div
        ref={sheenRef}
        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 opacity-0"
        style={{
          background:
            "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.26) 50%, rgba(255,255,255,0) 100%)",
        }}
      />
      {variant === "scan" ? (
        <div
          ref={scanSweepRef}
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{
            opacity: 0,
            background:
              "linear-gradient(90deg, rgba(139,210,103,0) 0%, rgba(139,210,103,0.85) 18%, rgba(139,210,103,0.95) 50%, rgba(139,210,103,0.85) 82%, rgba(139,210,103,0) 100%)",
            boxShadow: "0 0 18px rgba(139,210,103,0.5)",
          }}
        />
      ) : null}
      <div className="landing-grain pointer-events-none absolute inset-0 opacity-[0.06]" />
    </div>
  );
}
