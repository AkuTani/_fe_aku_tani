"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Search, UserRound } from "lucide-react";

const links = [
  { href: "/home", label: "Home", icon: LayoutGrid },
  { href: "/tanaman", label: "Cari Tanaman", icon: Search },
];

type SiteNavProps = {
  initials?: string;
};

export function SiteNav({ initials }: SiteNavProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-3 z-30 mx-auto mt-4 flex w-[calc(100%-1.5rem)] max-w-6xl items-center justify-between gap-2 rounded-2xl border border-[#E7E8E0] bg-white/95 px-3 py-2 shadow-[0_2px_12px_rgba(31,42,36,0.05)] backdrop-blur sm:gap-4 sm:rounded-full sm:px-5 sm:py-2.5">
      <Link href="/" aria-label="AkuTani, ke halaman utama" className="flex shrink-0 items-center">
        <Image
          src="/logo-wordmark.png"
          alt="AkuTani"
          width={753}
          height={461}
          priority
          className="h-10 w-auto object-contain sm:h-11"
        />
      </Link>

      <nav aria-label="Navigasi utama" className="flex items-center gap-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              aria-label={label}
              className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition sm:px-4 ${
                active
                  ? "border-[#CFE3AE] bg-[#E7F2D4] text-[#2E4A32]"
                  : "border-transparent text-[#5B665F] hover:bg-[#F5F6F1]"
              }`}
            >
              <Icon aria-hidden="true" size={15} />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          );
        })}
      </nav>

      <Link
        href="/profil"
        aria-label="Buka profil"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2E4A32] text-xs font-semibold text-white ring-2 ring-white transition hover:ring-[#CFE3AE] sm:h-10 sm:w-10 sm:text-sm"
      >
        {initials ? initials : <UserRound aria-hidden="true" size={17} />}
      </Link>
    </header>
  );
}
