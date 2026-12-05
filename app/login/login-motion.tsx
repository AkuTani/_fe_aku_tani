"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function LoginMotion({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const timelines = useRef<gsap.core.Timeline[]>([]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const nodes = container.current?.querySelectorAll("[data-anim]");
      timelines.current.forEach((timeline) => timeline.kill());
      if (nodes) {
        gsap.set(nodes, { opacity: 1, y: 0, scale: 1 });
      }
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, []);

  useGSAP(
    () => {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion) {
        return;
      }

      gsap.set(
        "[data-anim='brand'], [data-anim='register-link'], [data-anim='live-badge'], [data-anim='location']",
        { y: -14 },
      );
      gsap.set("[data-anim='heading'], [data-anim='hero']", { y: 34 });
      gsap.set("[data-anim='subheading'], [data-anim='hero-desc']", { y: 20 });
      gsap.set("[data-anim='form-field']", { y: 22 });
      gsap.set("[data-anim='submit'], [data-anim='signup']", { y: 16 });
      gsap.set("[data-anim='weather-card']", { y: 40, scale: 0.985 });
      gsap.set("[data-anim='crop-row']", { y: 18 });
      gsap.set("[data-anim='left-footer'], [data-anim='right-footer']", {
        y: 10,
      });

      const left = gsap.timeline({ defaults: { ease: "power3.out" } });

      left
        .to("[data-anim='brand']", { opacity: 1, y: 0, duration: 0.55 })
        .to(
          "[data-anim='register-link']",
          { opacity: 1, y: 0, duration: 0.55 },
          "<0.08",
        )
        .to(
          "[data-anim='heading']",
          { opacity: 1, y: 0, duration: 0.75 },
          "-=0.3",
        )
        .to(
          "[data-anim='subheading']",
          { opacity: 1, y: 0, duration: 0.6 },
          "-=0.55",
        )
        .to(
          "[data-anim='form-field']",
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.1 },
          "-=0.4",
        )
        .to(
          "[data-anim='submit']",
          { opacity: 1, y: 0, scale: 1, duration: 0.55 },
          "-=0.25",
        )
        .to(
          "[data-anim='signup']",
          { opacity: 1, y: 0, duration: 0.45 },
          "-=0.3",
        )
        .to(
          "[data-anim='left-footer']",
          { opacity: 1, y: 0, duration: 0.45 },
          "-=0.2",
        );

      const right = gsap.timeline({
        defaults: { ease: "power3.out" },
        delay: 0.1,
      });

      right
        .to("[data-anim='live-badge']", { opacity: 1, y: 0, duration: 0.55 })
        .to(
          "[data-anim='location']",
          { opacity: 1, y: 0, duration: 0.55 },
          "<0.08",
        )
        .to(
          "[data-anim='hero']",
          { opacity: 1, y: 0, duration: 0.85 },
          "-=0.25",
        )
        .to(
          "[data-anim='hero-desc']",
          { opacity: 1, y: 0, duration: 0.6 },
          "-=0.6",
        )
        .to(
          "[data-anim='weather-card']",
          { opacity: 1, y: 0, scale: 1, duration: 0.8 },
          "-=0.4",
        )
        .to(
          "[data-anim='crop-row']",
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 },
          "-=0.45",
        )
        .to(
          "[data-anim='right-footer']",
          { opacity: 1, y: 0, duration: 0.45 },
          "-=0.1",
        );

      timelines.current = [left, right];
    },
    { scope: container },
  );

  return (
    <main ref={container} className={className}>
      <noscript>
        <style>{`[data-anim]{opacity:1 !important;transform:none !important;}`}</style>
      </noscript>
      {children}
    </main>
  );
}
