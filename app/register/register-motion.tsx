"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function RegisterMotion({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const container = useRef<HTMLElement>(null);
  const timelines = useRef<gsap.core.Timeline[]>([]);

  // Jaring pengaman agar konten tidak tertinggal invisible bila animasi
  // gagal/tertahan (mis. tab di-throttle).
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const nodes = container.current?.querySelectorAll("[data-anim]");
      timelines.current.forEach((timeline) => timeline.kill());
      if (nodes) {
        gsap.set(nodes, { opacity: 1, y: 0 });
      }
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, []);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      gsap.set("[data-anim='reg-header']", { y: -12 });
      gsap.set("[data-anim='reg-form-card'], [data-anim='reg-api-card']", {
        y: 32,
      });
      gsap.set("[data-anim='reg-footer']", { y: 10 });

      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

      timeline
        .to("[data-anim='reg-header']", { opacity: 1, y: 0, duration: 0.5 })
        .to(
          "[data-anim='reg-form-card']",
          { opacity: 1, y: 0, duration: 0.65 },
          "-=0.25",
        )
        .to(
          "[data-anim='reg-api-card']",
          { opacity: 1, y: 0, duration: 0.65 },
          "-=0.5",
        )
        .to(
          "[data-anim='reg-footer']",
          { opacity: 1, y: 0, duration: 0.45 },
          "-=0.25",
        );

      timelines.current = [timeline];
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
