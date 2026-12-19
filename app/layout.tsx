import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.akutani.web.id"),

  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcut: "/favicon.ico",
  },

  openGraph: {
    title: "AkuTani — Cek Kecocokan Tanaman dengan Iklim Lahan",
    description: "Cocokkan kebutuhan tanaman dengan iklim lokal lahan Anda.",
    url: "https://www.akutani.web.id/",
    siteName: "AkuTani",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AkuTani",
      },
    ],
    locale: "id_ID",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "AkuTani — Cek Kecocokan Tanaman dengan Iklim Lahan",
    description: "Cocokkan kebutuhan tanaman dengan iklim lokal lahan Anda.",
    images: ["/og-image.png"],
  },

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
      suppressHydrationWarning
      className={`${jakarta.variable} ${jakarta.className} ${newsreader.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("akutani-theme")==="dark"){document.documentElement.classList.add("app-dark")}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
