import type { Metadata } from "next";
import { PestHistoryDetailView } from "@/components/pest-history-detail-view";
export const metadata: Metadata = {
  title: "Detail Hasil Scan | AkuTani",
  robots: {
    index: false,
    follow: false,
  },
};
export const instant = false;
export default async function RiwayatDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PestHistoryDetailView scanId={Number(id)} />;
}
