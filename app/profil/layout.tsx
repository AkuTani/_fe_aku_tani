import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/protected-route";

export const metadata: Metadata = {
  title: "Profile & Lokasi Lahan — AkuTani",
  description:
    "Kelola informasi akun petani, alamat lahan terdaftar, dan kode wilayah BMKG.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
