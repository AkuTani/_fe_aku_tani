import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/protected-route";

export const metadata: Metadata = {
  title: "Simulasi | AkuTani",
  description:
    "Simulasi interaktif pemilihan tanaman dengan data iklim BMKG dan pemindaian hama YOLO.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SimulasiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
