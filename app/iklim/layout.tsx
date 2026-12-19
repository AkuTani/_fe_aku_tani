import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/protected-route";

export const metadata: Metadata = {
  title: "Iklim & Kalender Tanam | AkuTani",
  description:
    "Prakiraan cuaca 24 jam BMKG dan kalender tanam 12 bulan untuk lahan Anda.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function IklimLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
