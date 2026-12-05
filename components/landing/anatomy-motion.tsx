"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export function AnatomyMotion({ children }: { children: React.ReactNode }) {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const card = container.current?.querySelector("[data-anatomy='card']");
      const copies = container.current?.querySelectorAll(
        "[data-anatomy='copy']",
      );

      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: container.current,
          start: "top 80%",
          once: true,
        },
      });

      if (card) {
        timeline.from(card, {
          x: -36,
          opacity: 0,
          duration: 0.75,
        });
      }

      if (copies?.length) {
        timeline.from(
          copies,
          {
            y: 22,
            opacity: 0,
            duration: 0.55,
            stagger: 0.07,
          },
          card ? "-=0.55" : 0,
        );
      }

      const cta = container.current?.querySelector("[data-anatomy='cta']");

      if (cta) {
        timeline.fromTo(
          cta,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5 },
          "-=0.15",
        );
      }
    },
    { scope: container },
  );

  return <div ref={container}>{children}</div>;
}
