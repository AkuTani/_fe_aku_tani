"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export function LandingMotion({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);

  // Jaring pengaman khusus elemen hero/header: bila GSAP gagal, konten
  // utama tetap terlihat setelah beberapa detik.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const nodes = container.current?.querySelectorAll(
        "[data-motion]:not([data-motion='reveal'])",
      );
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

      try {
        gsap.set("[data-motion='header']", { y: -12 });

        // Hero copy has its own CSS entrance (see globals.css) so it never
        // waits on hydration; only the header needs the GSAP timeline here.
        gsap.to("[data-motion='header']", {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: "power3.out",
        });

        ScrollTrigger.batch("[data-motion='reveal']", {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.07,
              ease: "power3.out",
              overwrite: true,
            }),
        });

        const footer = container.current?.querySelector(
          "[data-motion='footer']",
        );

        if (footer) {
          gsap.fromTo(
            footer,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: "power3.out",
              scrollTrigger: {
                trigger: footer,
                start: "top bottom",
                once: true,
              },
            },
          );
        }

        ScrollTrigger.refresh();
      } catch {
        gsap.set("[data-motion]", { opacity: 1, y: 0 });
      }
    },
    { scope: container },
  );

  return (
    <div ref={container} className={className}>
      <noscript>
        <style>{`[data-motion]{opacity:1 !important;transform:none !important;}`}</style>
      </noscript>
      {children}
    </div>
  );
}
