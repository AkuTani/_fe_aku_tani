import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/protected-route";
export const metadata: Metadata = {
  title: "Riwayat Scan Hama | AkuTani",
  description:
    "Lihat kembali hasil pemindaian hama tanaman yang pernah Anda kirim.",
  robots: {
    index: false,
    follow: false,
  },
};
export default function RiwayatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
