import Image from "next/image";
import Link from "next/link";

const navItems = [
  { href: "/#alur-pengguna", label: "Alur Pengguna" },
  { href: "/arsitektur", label: "Cara Kerja Teknis" },
  { href: "/arsitektur#teknologi", label: "Teknologi" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header
      data-motion="header"
      className="sticky top-0 z-40 border-b border-black/5 bg-[#F7F7F5]/90 backdrop-blur"
    >
      <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="focus-ring flex shrink-0 items-center gap-2.5 rounded-lg"
        >
          <span className="flex h-13 w-13 items-center justify-center  text-[#4B6B00]">
            <Image
              src={"/logo.png"}
              alt="Logo"
              width={100}
              height={100}
            ></Image>
          </span>
          <span className="text-[15px] font-bold tracking-tight">AkuTani</span>
        </Link>

        <nav className="hidden items-center gap-7 text-[12px] text-gray-600 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="focus-ring rounded-sm transition hover:text-[#3F7D26]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          <Link
            href="/login"
            className="focus-ring rounded-md text-[13px] font-medium text-gray-700 transition hover:text-[#3F7D26]"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="focus-ring rounded-full bg-[#0A0A0A] px-4 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#1B2A10]"
          >
            Daftar
          </Link>
        </div>
      </div>
    </header>
  );
}
