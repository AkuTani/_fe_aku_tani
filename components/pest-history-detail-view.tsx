"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CircleAlert, RefreshCw, ScanLine } from "lucide-react";
import {
  ApiError,
  getErrorMessage,
  getPestScan,
  type PestScan,
  type User,
} from "@/lib/api";
import { formatScanDate } from "@/lib/pest-format";
import { useSession, logoutSession } from "@/lib/use-session";
import { SiteNav } from "@/components/site-nav";
import { PageLoader } from "@/components/page-loader";
import { AppFooter } from "@/components/app-footer";
import { AppStage } from "@/components/app-3d/stage";
import { PestScanResult } from "@/components/pest-scan-result";

type DetailState = {
  scan: PestScan | null;
  loading: boolean;
  error: string | null;
  notFound: boolean;
};

const focusRingClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26]";

export function PestHistoryDetailView({ scanId }: { scanId: number }) {
  const router = useRouter();
  const { user, loading: userLoading } = useSession();
  const invalidId = !Number.isInteger(scanId) || scanId <= 0;
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<DetailState>({
    scan: null,
    loading: !invalidId,
    error: null,
    notFound: invalidId,
  });

  useEffect(() => {
    if (invalidId) return;
    let alive = true;
    async function load() {
      setState((previous) => ({
        ...previous,
        loading: true,
        error: null,
        notFound: false,
      }));
      try {
        const scan = await getPestScan(scanId);
        if (alive) {
          setState({ scan, loading: false, error: null, notFound: false });
        }
      } catch (caught) {
        if (!alive) return;
        if (caught instanceof ApiError && caught.status === 404) {
          setState({ scan: null, loading: false, error: null, notFound: true });
        } else {
          setState({
            scan: null,
            loading: false,
            error: getErrorMessage(caught),
            notFound: false,
          });
        }
      }
    }
    void load();
    return () => {
      alive = false;
    };
  }, [scanId, reloadKey, invalidId]);

  async function handleLogout() {
    await logoutSession();
    router.replace("/login");
    router.refresh();
  }

  if (userLoading || !user) {
    return <PageLoader label="Menyiapkan detail scan..." />;
  }

  if (invalidId || state.notFound) {
    return (
      <ScanShell onLogout={handleLogout} user={user}>
        <div className="mx-auto max-w-lg app-card p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F8E8] text-[#4B6B00]">
            <ScanLine aria-hidden="true" size={22} />
          </span>
          <h1 className="mt-4 font-serif text-[24px] font-medium tracking-[-0.01em] text-[#171717]">
            Hasil scan tidak ditemukan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
            Hasil scan ini tidak ada atau bukan milik akun Anda.
          </p>
          <Link
            href="/riwayat"
            className={`mt-5 app-btn-primary h-11 px-5 ${focusRingClass}`}
          >
            <ArrowLeft aria-hidden="true" size={14} />
            Kembali ke riwayat
          </Link>
        </div>
      </ScanShell>
    );
  }

  if (state.loading) {
    return <PageLoader label="Memuat detail scan..." />;
  }

  if (state.error || !state.scan) {
    return (
      <ScanShell onLogout={handleLogout} user={user}>
        <div className="mx-auto max-w-lg rounded-[26px] border border-[#F0D9D2] bg-[#FDF7F5] p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#B3261E] ring-1 ring-[#F0D9D2]">
            <CircleAlert aria-hidden="true" size={22} />
          </span>
          <h1 className="mt-4 font-serif text-[24px] font-medium tracking-[-0.01em] text-[#171717]">
            Detail scan belum bisa dimuat
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#7A5B54]">
            {state.error || "Terjadi kesalahan saat mengambil detail scan."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className={`app-btn-primary h-11 px-5 ${focusRingClass}`}
            >
              <RefreshCw aria-hidden="true" size={14} />
              Coba lagi
            </button>
            <Link
              href="/riwayat"
              className={`app-btn-secondary h-11 px-5 ${focusRingClass}`}
            >
              Kembali ke riwayat
            </Link>
          </div>
        </div>
      </ScanShell>
    );
  }

  const scan = state.scan;
  return (
    <ScanShell onLogout={handleLogout} user={user}>
      <div data-app-reveal="hero" className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/riwayat"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F7A44] transition hover:gap-2.5 hover:text-[#18643A]"
        >
          <ArrowLeft aria-hidden="true" size={14} />
          Kembali ke riwayat
        </Link>
        <Link
          href="/pindai"
          className={`app-btn-primary h-11 px-5 ${focusRingClass}`}
        >
          <ScanLine aria-hidden="true" size={14} />
          Scan tanaman lain
        </Link>
      </div>

      <div data-app-reveal="hero" className="mb-5">
        <h1 className="font-serif text-[clamp(2rem,3.4vw,2.6rem)] font-medium leading-[1.04] tracking-[-0.02em] text-[#171717]">
          Hasil Pemindaian <em className="italic text-[#9A4A2C]">Hama</em>
        </h1>
        <p className="mt-2 text-sm text-[#6B6B6B]">
          Scan #{scan.id} · {formatScanDate(scan.created_at)}
          {scan.plant ? ` · Tanaman: ${scan.plant.canonical_name}` : ""}
        </p>
      </div>

      <div data-app-reveal="section" className="mb-5 overflow-hidden rounded-[26px] border border-[#E7E8E0] bg-[#0c120f] shadow-[0_14px_34px_rgba(31,42,36,0.08)]">
        <AppStage
          variant="scan"
          scanning={false}
          atmosphere={{ hour: 18.2 }}
          className="h-[180px] sm:h-[210px]"
        />
      </div>

      <div data-app-reveal="section">
        <PestScanResult
          scan={scan}
          imageSrc={scan.image_url}
          imageUnavailableNote="Foto asli tidak tersedia. Kotak deteksi tidak ditampilkan, tetapi daftar deteksi dan saran tetap tersedia."
          actions={
            <>
              <Link
                href="/pindai"
                className={`app-btn-primary h-11 px-5 ${focusRingClass}`}
              >
                <ScanLine aria-hidden="true" size={14} />
                Scan tanaman lain
              </Link>
              <Link
                href="/riwayat"
                className={`app-btn-secondary h-11 px-5 ${focusRingClass}`}
              >
                <ArrowLeft aria-hidden="true" size={14} />
                Kembali ke riwayat
              </Link>
            </>
          }
        />
      </div>
    </ScanShell>
  );
}

function ScanShell({
  user,
  onLogout,
  children,
}: {
  user: User;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  return (
    <main className="app-canvas flex min-h-screen flex-col text-[#171717]">
      <SiteNav user={user} onLogout={onLogout} />
      <div className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {children}
      </div>
      <AppFooter
        label="© 2026 AkuTani · Pemindaian Hama Tanaman"
        tagline="Deteksi · Saran · Verifikasi"
      />
    </main>
  );
}
