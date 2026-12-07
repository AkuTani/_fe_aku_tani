import type { Metadata } from "next";
import { PlantSearch } from "@/components/plant-search";

export const metadata: Metadata = {
  title: "Cari Tanaman | AkuTani",
  description:
    "Cari tanaman dan lihat kebutuhan tumbuh serta panduan singkatnya.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TanamanPage() {
  return <PlantSearch />;
}
