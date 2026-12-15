import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/protected-route";
export const metadata: Metadata = {
  title: "Pindai Hama Tanaman | AkuTani",
  description:
    "Ambil atau unggah foto tanaman untuk mendeteksi hama dan mendapatkan saran pengendalian awal.",
  robots: {
    index: false,
    follow: false,
  },
};
export default function PindaiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
