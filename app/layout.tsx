import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.akutani.web.id"),
  title: "AkuTani — Cek Kecocokan Tanaman dengan Iklim Lahan",
  description:
    "AkuTani mencocokkan kondisi iklim lokal lahan Anda dari BMKG dengan kebutuhan agronomis setiap komoditas.",
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "KLjEHuE2FwDeiTtrCFwCMeldosyIx-x5zfe-Hn2WvAU",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${jakarta.className} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
