import type { Metadata } from "next";
import { AlurPenggunaan } from "@/components/landing/alur-penggunaan";
import { Banner } from "@/components/landing/banner";
import { Faqs } from "@/components/landing/faqs";
import { Hero } from "@/components/landing/hero";
import { LandingMotion } from "@/components/landing/landing-motion";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { TentangAkutani } from "@/components/landing/tentang-akutani";
import AnatomyPage from "@/components/landing/anatomy";

export const metadata: Metadata = {
  title: "AkuTani — Cek Kecocokan Tanaman dengan Iklim Lahan",
  description:
    "Cocokkan kebutuhan tanaman dengan suhu optimal, batas absolut, cahaya, dan bulan tanam di lokasi lahan Anda.",
  alternates: {
    canonical: "https://www.akutani.web.id/",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return (
    <LandingMotion className="min-h-screen bg-[#F7F7F5] text-[#1A1A1A]">
      <SiteHeader />
      <main>
        <Hero />
        <TentangAkutani />
        <AnatomyPage />
        <AlurPenggunaan />
        <Faqs />
        <Banner />
      </main>
      <SiteFooter></SiteFooter>
    </LandingMotion>
  );
}
