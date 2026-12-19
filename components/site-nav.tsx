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
    <header className="pointer-events-none sticky top-0 z-40 pt-3">
      <div className="mx-auto grid min-h-12 w-full max-w-[1320px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 sm:px-6">
        <Link
          href="/home"
          aria-label="AkuTani, ke halaman utama"
          className="app-glass-pill focus-ring pointer-events-auto flex min-w-0 shrink-0 items-center gap-2 justify-self-start rounded-full py-1.5 pl-2 pr-3.5"
        >
          <Image
            src="/logo-wordmark.png"
            alt="AkuTani"
            width={753}
            height={461}
            priority
            className="h-8 w-auto object-contain sm:h-9"
          />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="app-glass-pill pointer-events-auto flex items-center gap-0.5 rounded-full p-1"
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
                className={`focus-ring inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3.5 sm:text-xs ${
                  active
                    ? "bg-[#0A0A0A] text-white shadow-[0_2px_6px_rgba(10,10,10,0.16)]"
                    : "text-[#4E5A52] hover:bg-white/55 hover:text-[#1B1B1B]"
                }`}
              >
                <Icon aria-hidden="true" size={14} />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pointer-events-auto flex min-w-0 items-center gap-2 justify-self-end">
          {loading ? (
            <div className="app-glass-pill flex items-center gap-1.5 rounded-full p-1.5 pl-3">
              <span className="h-4 w-16 animate-pulse rounded-full bg-[#E7E8E0]" />
              <span className="h-7 w-12 animate-pulse rounded-full bg-[#E7E8E0]" />
            </div>
          ) : user ? (
            <div className="app-glass-pill flex min-w-0 items-center gap-1 rounded-full p-1 pl-3">
              <span className="hidden max-w-[150px] truncate text-[11px] font-medium text-[#4E5A52] sm:inline-flex">
                @{user.username}
              </span>
              {onLogout ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="focus-ring rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#2E3B33] transition hover:bg-white/60 hover:text-[#0A0A0A] sm:text-xs"
                >
                  Keluar
                </button>
              ) : null}
            </div>
          ) : (
            <Link
              href="/login"
              className="focus-ring rounded-full bg-[#0A0A0A] px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-[#1B2A10] sm:text-xs"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
