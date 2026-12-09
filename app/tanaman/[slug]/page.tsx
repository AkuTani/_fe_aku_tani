import type { Metadata } from "next";
import { PlantAnalysisView } from "@/components/plant-analysis";

export const metadata: Metadata = {
  title: "Analisis Tanaman | AkuTani",
  description:
    "Kecocokan tanaman dengan kondisi cuaca lahan hari ini dan prakiraan beberapa hari ke depan.",
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

export default async function PlantAnalysisPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <PlantAnalysisView slug={slug} />;
}
