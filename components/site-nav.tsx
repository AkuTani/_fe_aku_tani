"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { History, House, Leaf, ScanLine, UserRound } from "lucide-react";
import type { User } from "@/lib/api";
import { useSession, logoutSession } from "@/lib/use-session";

const links = [
  { href: "/home", label: "Home", icon: House },
  { href: "/tanaman", label: "Tanaman", icon: Leaf },
  { href: "/pindai", label: "Pindai", icon: ScanLine },
  { href: "/riwayat", label: "Riwayat", icon: History },
  { href: "/profil", label: "Profile", icon: UserRound },
];

type NavShellProps = {
  user: User | null;
  loading?: boolean;
  onLogout?: () => void;
};

type SiteNavProps = {
  user?: User | null;
  onLogout?: () => void;
};

export function SiteNav({ user, onLogout }: SiteNavProps) {
  // Halaman yang sudah punya data sesi (mis. Home) mengirim `user` langsung.
  // Halaman lain memakai jalur sesi mandiri di bawah supaya nav tetap lengkap.
  if (user !== undefined) {
    return <NavShell user={user} onLogout={onLogout} />;
  }

  return <SessionSiteNav />;
}

function SessionSiteNav() {
  const router = useRouter();
  const { user, loading } = useSession();

  async function handleLogout() {
    await logoutSession();
    router.replace("/login");
    router.refresh();
  }

  return <NavShell user={user} loading={loading} onLogout={handleLogout} />;
}

function NavShell({ user, loading, onLogout }: NavShellProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E9E4] bg-white/95 backdrop-blur">
      <div className="mx-auto grid h-16 w-full max-w-[1320px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 sm:px-6">
        <Link
          href="/home"
          aria-label="AkuTani, ke halaman utama"
          className="flex min-w-0 items-center gap-2 justify-self-start"
        >
          <Image
            src="/logo-wordmark.png"
            alt="AkuTani"
            width={753}
            height={461}
            priority
            className="h-10 w-auto object-contain sm:h-12"
          />
          <span className="hidden rounded-full bg-[#F3F3F1] px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#8A8A8A] uppercase md:inline">
            Logo
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-0.5 rounded-full border border-[#E8EAE5] bg-white p-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
        >
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/home"
                ? pathname === "/home" || pathname === "/"
                : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3.5 sm:text-xs ${
                  active
                    ? "bg-[#0C0C0C] text-white"
                    : "text-[#5E5E5E] hover:bg-[#F4F4F2] hover:text-[#1B1B1B]"
                }`}
              >
                <Icon aria-hidden="true" size={14} />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex min-w-0 items-center gap-2 justify-self-end sm:gap-4">
          {loading ? (
            <span className="h-7 w-20 animate-pulse rounded-full bg-[#F1F1EF]" />
          ) : user ? (
            <span className="hidden max-w-[150px] truncate rounded-full bg-[#F3F3F1] px-3 py-1.5 text-[11px] text-[#5E5E5E] sm:inline-flex">
              @{user.username}
            </span>
          ) : null}

          {loading ? (
            <span className="h-7 w-12 animate-pulse rounded-full bg-[#F1F1EF]" />
          ) : user && onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="text-xs font-medium text-[#3E3E3E] transition hover:text-black sm:text-[13px]"
            >
              Keluar
            </button>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-[#0C0C0C] px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#262626] sm:text-xs"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
