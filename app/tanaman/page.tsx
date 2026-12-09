import type { Metadata } from "next";
import { KatalogTanamanView } from "@/components/katalog-tanaman";

export const metadata: Metadata = {
  title: "Katalog Tanaman & Komoditas | AkuTani",
  description:
    "Temukan tanaman yang paling sesuai untuk lahan Anda. Bandingkan kebutuhan suhu, kelembapan, dan hujan tiap komoditas dengan kondisi iklim terkini.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TanamanPage() {
  return <KatalogTanamanView />;
}
