import type { Metadata } from "next";
import { AlurPenggunaan } from "@/components/landing/alur-penggunaan";
import { Arsitektur } from "@/components/landing/arsitektur";
import { Banner } from "@/components/landing/banner";
import { Faqs } from "@/components/landing/faqs";
import { Hero } from "@/components/landing/hero";
import { LandingMotion } from "@/components/landing/landing-motion";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { TentangAkutani } from "@/components/landing/tentang-akutani";

export const metadata: Metadata = {
  title: "AkuTani — Ketahui tanaman paling cocok",
  description:
    "AkuTani mencocokkan kondisi iklim lokal lahan Anda dari BMKG dengan kebutuhan agronomis setiap komoditas secara cepat dan terukur.",
};

export default function HomePage() {
  return (
    <LandingMotion className="min-h-screen bg-[#F7F7F5] text-[#1A1A1A]">
      <SiteHeader />
      <main>
        <Hero />
        <TentangAkutani />
        <AlurPenggunaan />
        <Arsitektur />
        <Faqs />
        <Banner />
      </main>
      <SiteFooter />
    </LandingMotion>
  );
}
