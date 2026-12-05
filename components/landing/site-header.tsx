import { Leaf } from "lucide-react";
import Link from "next/link";

const navItems = [
  { href: "#alur-pengguna", label: "Alur Pengguna" },
  { href: "#cara-kerja", label: "Cara Kerja Teknis" },
  { href: "#teknologi", label: "Teknologi" },
  { href: "#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header
      data-motion="header"
      className="sticky top-0 z-40 border-b border-black/5 bg-[#F7F7F5]/90 backdrop-blur"
    >
      <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#4B6B00]/25 bg-[#EDF4E2] text-[#4B6B00]">
            <Leaf size={16} />
          </span>
          <span className="text-[15px] font-bold tracking-tight">AkuTani</span>
          <span className="rounded-full border border-gray-300 px-1.5 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.14em] text-gray-500">
            Logo
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-[12px] text-gray-600 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition hover:text-[#3F7D26]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          <Link
            href="/login"
            className="text-[13px] font-medium text-gray-700 transition hover:text-[#3F7D26]"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-[#0A0A0A] px-4 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#1B2A10]"
          >
            Daftar
          </Link>
        </div>
      </div>
    </header>
  );
}
