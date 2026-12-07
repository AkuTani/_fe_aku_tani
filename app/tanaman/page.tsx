import type { Metadata } from "next";
import { KatalogTanamanView } from "@/components/katalog-tanaman";

export const metadata: Metadata = {
  title: "Katalog Tanaman & Komoditas | AkuTani",
  description:
    "Katalog ringkas tanaman dan komoditas AkuTani untuk memindai kebutuhan tumbuh dan kecocokan lahan.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TanamanPage() {
  return <KatalogTanamanView />;
}
