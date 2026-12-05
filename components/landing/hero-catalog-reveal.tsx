"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

/**
 * Kartu katalog berada di dalam Suspense (data diambil saat request),
 * jadi animasinya dijalankan ketika konten benar-benar sudah di-stream.
 */
export function HeroCatalogReveal({
  children,
}: {
  children: React.ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      gsap.fromTo(
        container.current,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
      );
    },
    { scope: container },
  );

  return (
    <div ref={container} className="flex w-full justify-center">
      {children}
    </div>
  );
}
