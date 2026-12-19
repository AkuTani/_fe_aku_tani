"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import {
  History,
  House,
  Leaf,
  LogOut,
  Moon,
  ScanLine,
  Sun,
  UserRound,
} from "lucide-react";
import type { User } from "@/lib/api";
import { useSession, logoutSession } from "@/lib/use-session";

const THEME_KEY = "akutani-theme";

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

const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_KEY) return;
    const next = event.newValue === "dark";
    document.documentElement.classList.toggle("app-dark", next);
    callback();
  };
  window.addEventListener("storage", onStorage);
  themeListeners.add(callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    themeListeners.delete(callback);
  };
}

function getThemeSnapshot() {
  return document.documentElement.classList.contains("app-dark");
}

function getThemeServerSnapshot() {
  return false;
}

function applyDashboardTheme(next: boolean) {
  document.documentElement.classList.toggle("app-dark", next);
  try {
    window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
  } catch {
    void 0;
  }
  themeListeners.forEach((listener) => listener());
}

function useDashboardTheme() {
  const dark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot,
  );
  return { dark, setTheme: applyDashboardTheme };
}

function NavShell({ user, loading, onLogout }: NavShellProps) {
  const pathname = usePathname();
  const { dark, setTheme } = useDashboardTheme();

  const isActive = (href: string) =>
    href === "/home"
      ? pathname === "/home" || pathname === "/"
      : pathname.startsWith(href);

  return (
    <>
      <aside
        data-app-reveal="hero"
        className="pointer-events-none fixed top-4 bottom-4 left-4 z-40 hidden w-[224px] lg:block"
      >
        <div className="app-glass-pill pointer-events-auto flex h-full flex-col overflow-hidden rounded-[30px] p-3.5">
          <Link
            href="/home"
            aria-label="AkuTani, ke halaman utama"
            className="app-sidebar-logo app-logo-link focus-ring flex items-center gap-2 rounded-2xl px-2 py-2"
          >
            <Image
              src="/logo-wordmark.png"
              alt="AkuTani"
              width={753}
              height={461}
              priority
              className="h-10 w-auto object-contain"
            />
          </Link>

          <div className="my-3 h-px bg-[#E7E8E0]" />

          <nav
            aria-label="Navigasi utama"
            className="scrollbar-hide flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto"
          >
            {links.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  aria-label={label}
                  className={`focus-ring app-nav-link group inline-flex items-center gap-2.5 rounded-full px-2.5 py-2 text-left text-[12.5px] font-medium transition ${
                    active ? "app-nav-link-active" : ""
                  }`}
                >
                  <span className="app-nav-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition">
                    <Icon aria-hidden="true" size={14} />
                  </span>
                  <span className="truncate">{label}</span>
                  {active ? (
                    <span className="app-nav-dot ml-auto mr-1.5 h-1.5 w-1.5 shrink-0 rounded-full" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto pt-3">
            <div className="mb-3 h-px bg-[#E7E8E0]" />

            <div className="mb-2.5 rounded-[20px] border border-[#E7E8E0] bg-white/60 p-1.5">
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => setTheme(false)}
                  aria-pressed={!dark}
                  aria-label="Mode terang"
                  title="Mode terang"
                  className={`focus-ring app-theme-option inline-flex h-8 items-center justify-center rounded-full transition ${
                    !dark ? "app-theme-option-active" : ""
                  }`}
                >
                  <Sun aria-hidden="true" size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setTheme(true)}
                  aria-pressed={dark}
                  aria-label="Mode gelap"
                  title="Mode gelap"
                  className={`focus-ring app-theme-option inline-flex h-8 items-center justify-center rounded-full transition ${
                    dark ? "app-theme-option-active" : ""
                  }`}
                >
                  <Moon aria-hidden="true" size={14} />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col gap-2 rounded-[20px] border border-[#E7E8E0] bg-white/60 p-3">
                <span className="h-8 w-full animate-pulse rounded-full bg-[#E7E8E0]" />
                <span className="h-9 w-full animate-pulse rounded-full bg-[#E7E8E0]" />
              </div>
            ) : user ? (
              <div className="rounded-[20px] border border-[#E7E8E0] bg-white/65 p-2.5">
                <div className="flex min-w-0 items-center gap-2.5 px-1">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0E1511] text-[#8BD267]">
                    <UserRound aria-hidden="true" size={14} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-[#2E3B33]">
                    @{user.username}
                  </span>
                </div>
                {onLogout ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="focus-ring mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[#E7E8E0] bg-white/80 text-[11px] font-semibold text-[#2E3B33] transition hover:border-[#B9C9A6] hover:text-[#3F7D26]"
                  >
                    <LogOut aria-hidden="true" size={13} />
                    Keluar
                  </button>
                ) : null}
              </div>
            ) : (
              <Link
                href="/login"
                className="focus-ring flex h-10 w-full items-center justify-center rounded-full bg-[#0A0A0A] text-xs font-semibold text-white transition hover:bg-[#1B2A10]"
              >
                Masuk
              </Link>
            )}
          </div>
        </div>
      </aside>

      <header
        data-app-reveal="hero"
        className="pointer-events-none sticky top-0 z-40 pt-3 lg:hidden"
      >
        <div className="mx-auto grid min-h-12 w-full max-w-[1320px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 sm:px-6">
          <Link
            href="/home"
            aria-label="AkuTani, ke halaman utama"
            className="app-logo-link app-glass-pill focus-ring pointer-events-auto flex min-w-0 shrink-0 items-center gap-2 justify-self-start rounded-full py-1.5 pr-3.5 pl-2"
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
              const active = isActive(href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  aria-label={label}
                  className={`focus-ring app-nav-link inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3.5 sm:text-xs ${
                    active ? "app-nav-link-active" : ""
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
            <button
              type="button"
              onClick={() => setTheme(!dark)}
              aria-label={dark ? "Mode terang" : "Mode gelap"}
              title={dark ? "Mode terang" : "Mode gelap"}
              className="app-glass-pill focus-ring app-theme-option inline-flex h-9 w-9 items-center justify-center rounded-full transition"
            >
              {dark ? (
                <Sun aria-hidden="true" size={14} />
              ) : (
                <Moon aria-hidden="true" size={14} />
              )}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
