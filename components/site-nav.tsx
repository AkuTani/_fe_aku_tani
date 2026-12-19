"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  CloudSun,
  FlaskConical,
  History,
  House,
  Leaf,
  LogOut,
  Menu,
  Moon,
  ScanLine,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import type { User } from "@/lib/api";
import { useSession, logoutSession } from "@/lib/use-session";

const THEME_KEY = "akutani-theme";

const mainLinks = [
  { href: "/home", label: "Home", icon: House },
  { href: "/tanaman", label: "Tanaman", icon: Leaf },
  { href: "/pindai", label: "Pindai", icon: ScanLine },
  { href: "/riwayat", label: "Riwayat", icon: History },
];

const subLinks = [
  { href: "/simulasi", label: "Simulasi", icon: FlaskConical },
  { href: "/iklim", label: "Iklim", icon: CloudSun },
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

function NavPanel({
  isActive,
  user,
  loading,
  onLogout,
  dark,
  setTheme,
  onNavigate,
}: {
  isActive: (href: string) => boolean;
  user: User | null;
  loading?: boolean;
  onLogout?: () => void;
  dark: boolean;
  setTheme: (next: boolean) => void;
  onNavigate?: () => void;
}) {
  const renderLink = ({
    href,
    label,
    icon: Icon,
  }: (typeof mainLinks)[number]) => {
    const active = isActive(href);

    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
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
          <span className="app-nav-dot mr-1.5 ml-auto h-1.5 w-1.5 shrink-0 rounded-full" />
        ) : null}
      </Link>
    );
  };

  return (
    <>
      <Link
        href="/home"
        onClick={onNavigate}
        aria-label="AkuTani, ke halaman utama"
        className="app-sidebar-logo app-logo-link focus-ring flex items-center gap-2 self-start rounded-2xl px-2 py-2"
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

      <div className="my-6 h-px bg-[#E7E8E0]" />

      <nav
        aria-label="Navigasi utama"
        className="scrollbar-hide flex min-h-0 flex-1 flex-col overflow-y-auto"
      >
        <p className="app-eyebrow px-2.5 pt-1 pb-2 text-[#8A928B]">
          Menu Utama
        </p>
        <div className="flex flex-col gap-1.5">{mainLinks.map(renderLink)}</div>
        <div className="my-3 h-px bg-[#E7E8E0]" />
        <p className="app-eyebrow px-2.5 pb-2 text-[#8A928B]">Sub Menu</p>
        <div className="flex flex-col gap-1.5">{subLinks.map(renderLink)}</div>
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
            onClick={onNavigate}
            className="focus-ring flex h-10 w-full items-center justify-center rounded-full bg-[#0A0A0A] text-xs font-semibold text-white transition hover:bg-[#1B2A10]"
          >
            Masuk
          </Link>
        )}
      </div>
    </>
  );
}

function NavShell({ user, loading, onLogout }: NavShellProps) {
  const pathname = usePathname();
  const { dark, setTheme } = useDashboardTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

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
          <NavPanel
            isActive={isActive}
            user={user}
            loading={loading}
            onLogout={onLogout}
            dark={dark}
            setTheme={setTheme}
          />
        </div>
      </aside>

      <header
        data-app-reveal="hero"
        className="pointer-events-none sticky top-0 z-30 pt-3 lg:hidden"
      >
        <div className="mx-auto flex min-h-12 w-full max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/home"
            aria-label="AkuTani, ke halaman utama"
            className="app-logo-link app-glass-pill focus-ring pointer-events-auto flex min-w-0 shrink-0 items-center gap-2 rounded-full py-1.5 pr-3.5 pl-2"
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

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Buka menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            className="app-glass-pill focus-ring pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full text-[#2B2B2B] transition"
          >
            <Menu aria-hidden="true" size={18} />
          </button>
        </div>
      </header>

      <div
        role="presentation"
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="mobile-nav-panel"
        aria-hidden={!menuOpen}
        className={`fixed top-3 bottom-3 left-3 z-50 w-[min(282px,calc(100vw-24px))] transition-[transform,visibility] duration-300 ease-out lg:hidden ${
          menuOpen
            ? "visible translate-x-0"
            : "invisible -translate-x-[calc(100%+24px)]"
        }`}
      >
        <div className="app-glass-pill relative flex h-full flex-col overflow-hidden rounded-[30px] p-3.5">
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Tutup menu"
            className="focus-ring absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E8E0] bg-white/80 text-[#2E3B33] transition"
          >
            <X aria-hidden="true" size={16} />
          </button>
          <NavPanel
            isActive={isActive}
            user={user}
            loading={loading}
            onLogout={onLogout}
            dark={dark}
            setTheme={setTheme}
            onNavigate={() => setMenuOpen(false)}
          />
        </div>
      </aside>
    </>
  );
}
