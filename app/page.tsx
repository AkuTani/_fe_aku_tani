import type { Metadata } from "next";
import { LandingExperience } from "@/components/landing/landing-experience";

export const metadata: Metadata = {
  title: "AkuTani — Cek Kecocokan Tanaman dengan Iklim Lahan",
  description:
    "Cocokkan kebutuhan tanaman dengan suhu optimal, batas absolut, cahaya, bulan tanam, dan iklim lokal BMKG—lalu pindai hama dari foto daun dengan YOLO.",
  alternates: {
    canonical: "https://www.akutani.web.id/",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return <LandingExperience />;
}
