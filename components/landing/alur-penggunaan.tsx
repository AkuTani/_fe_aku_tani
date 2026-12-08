"use client";

import { useEffect, useRef } from "react";
import { ChartColumn, KeyRound, Search, UserPlus } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

const steps = [
  {
    label: "Tahap 1",
    icon: UserPlus,
    title: "Daftar Akun & Alamat",
    description:
      "Isi username, email, password, lalu lengkapi lokasi lahan dari provinsi hingga desa.",
  },
  {
    label: "Tahap 2",
    icon: KeyRound,
    title: "Masuk ke AkuTani",
    description:
      "Login menggunakan email dan kata sandi untuk membuka profil wilayah lahan Anda.",
  },
  {
    label: "Tahap 3",
    icon: Search,
    title: "Cari Tanaman",
    description:
      "Cari nama komoditas atau varietas yang ingin Anda tanam pada musim ini.",
  },
  {
    label: "Tahap 4",
    icon: ChartColumn,
    title: "Analisis Kecocokan",
    description:
      "Dapatkan skor kecocokan (%) serta rincian kesesuaian suhu dan kelembapan.",
  },
];

export function AlurPenggunaan() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      gsap.from("[data-step-card]", {
        y: 26,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    },
    { scope: sectionRef },
  );

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const media = gsap.matchMedia();

    media.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const getDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth);

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${getDistance()}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        return () => {
          tween.kill();
        };
      },
    );

    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(frame);
      media.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="alur-pengguna"
      className="relative overflow-hidden bg-white px-0 py-24 sm:py-32 lg:flex lg:h-screen lg:min-h-[720px] lg:flex-col lg:justify-center lg:py-0"
    >
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        <div className="text-center">
          <p
            data-motion="reveal"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#4B6B00]"
          >
            Alur Penggunaan
          </p>
          <h2
            data-motion="reveal"
            className="mx-auto mt-4 max-w-[520px] text-[24px] font-bold leading-tight tracking-tight sm:text-[30px]"
          >
            Empat langkah dari pendaftaran hingga hasil analisis
          </h2>
          <p
            data-motion="reveal"
            className="mx-auto mt-4 max-w-[540px] text-[13px] leading-relaxed text-gray-500"
          >
            Dirancang ringkas agar petani dan pengelola lahan bisa langsung
            memeriksa kecocokan komoditas.
          </p>
        </div>
      </div>

      <div className="mt-14 lg:mt-16">
        <div className="scrollbar-hide overflow-x-auto pb-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26] lg:overflow-visible lg:pb-0">
          <div
            ref={trackRef}
            role="list"
            className="flex w-max snap-x snap-mandatory gap-4 px-5 sm:gap-5 sm:px-8 lg:snap-none lg:pl-[max(2rem,calc((100vw-1120px)/2))] lg:pr-[max(2rem,calc((100vw-1120px)/2))]"
          >
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.label}
                  data-step-card
                  role="listitem"
                  className="flex min-h-[260px] w-[min(80vw,520px)] shrink-0 snap-center flex-col rounded-2xl border border-[#ECECE7] bg-[#FAFAF8] p-6 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3DC] text-[#4B6B00]">
                      <Icon size={20} />
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B]">
                      {step.label}
                    </span>
                  </div>

                  <h3 className="mt-6 text-[18px] font-semibold sm:text-[20px]">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[400px] text-[13px] leading-relaxed text-gray-500">
                    {step.description}
                  </p>

                  <span className="mt-auto pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-[#4B6B00]">
                    0{index + 1} / 04
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="mt-5 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B6B6B]">
        <span className="lg:hidden">Geser ke samping untuk melihat tahapan</span>
        <span className="hidden lg:inline">
          Scroll untuk menelusuri setiap tahap
        </span>
      </p>
    </section>
  );
}
