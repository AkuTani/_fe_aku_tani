import type { Metadata } from "next";
import { Arsitektur } from "@/components/landing/arsitektur";
import { RevealMotion } from "@/components/landing/reveal-motion";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export const metadata: Metadata = {
  title: "Arsitektur | AkuTani",
  description:
    "Pipeline, API, dan teknologi di balik setiap rekomendasi tanaman AkuTani.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ArsitekturPage() {
  return (
    <RevealMotion className="min-h-screen bg-white text-[#1A1A1A]">
      <SiteHeader />
      <main>
        <Arsitektur />
      </main>
      <SiteFooter />
    </RevealMotion>
  );
}
