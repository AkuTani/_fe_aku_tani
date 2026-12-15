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
        <div className="mx-auto max-w-lg rounded-2xl border border-[#E5E7E1] bg-white p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E9F4E9] text-[#1F7A44]">
            <ScanLine aria-hidden="true" size={22} />
          </span>
          <h1 className="mt-4 text-lg font-semibold tracking-tight text-[#171717] sm:text-xl">
            Hasil scan tidak ditemukan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
            Hasil scan ini tidak ada atau bukan milik akun Anda.
          </p>
          <Link
            href="/riwayat"
            className={`mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-[#0C0C0C] px-5 text-xs font-semibold text-white transition hover:bg-[#262626] ${focusRingClass}`}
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
        <div className="mx-auto max-w-lg rounded-2xl border border-[#F0D9D2] bg-[#FDF7F5] p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#B4442F] ring-1 ring-[#F0D9D2]">
            <CircleAlert aria-hidden="true" size={22} />
          </span>
          <h1 className="mt-4 text-lg font-semibold tracking-tight text-[#171717] sm:text-xl">
            Detail scan belum bisa dimuat
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#7A5B54]">
            {state.error || "Terjadi kesalahan saat mengambil detail scan."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className={`inline-flex h-11 items-center gap-2 rounded-full bg-[#0C0C0C] px-5 text-xs font-semibold text-white transition hover:bg-[#262626] ${focusRingClass}`}
            >
              <RefreshCw aria-hidden="true" size={14} />
              Coba lagi
            </button>
            <Link
              href="/riwayat"
              className={`inline-flex h-11 items-center gap-2 rounded-full border border-[#E5E7E1] bg-white px-5 text-xs font-semibold text-[#2B2B2B] transition hover:border-[#C9D8BD] hover:bg-[#F5F8F1] ${focusRingClass}`}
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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/riwayat"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F7A44] transition hover:gap-2.5 hover:text-[#18643A]"
        >
          <ArrowLeft aria-hidden="true" size={14} />
          Kembali ke riwayat
        </Link>
        <Link
          href="/pindai"
          className={`inline-flex h-11 items-center gap-2 rounded-full bg-[#0C0C0C] px-4 text-xs font-semibold text-white transition hover:bg-[#262626] ${focusRingClass}`}
        >
          <ScanLine aria-hidden="true" size={14} />
          Scan tanaman lain
        </Link>
      </div>

      <div className="mb-5">
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-[#171717] sm:text-3xl">
          Hasil Pemindaian Hama
        </h1>
        <p className="mt-2 text-sm text-[#6B6B6B]">
          Scan #{scan.id} · {formatScanDate(scan.created_at)}
          {scan.plant ? ` · Tanaman: ${scan.plant.canonical_name}` : ""}
        </p>
      </div>

      <PestScanResult
        scan={scan}
        imageSrc={scan.image_url}
        imageUnavailableNote="Foto asli tidak tersedia. Kotak deteksi tidak ditampilkan, tetapi daftar deteksi dan saran tetap tersedia."
        actions={
          <>
            <Link
              href="/pindai"
              className={`inline-flex h-11 items-center gap-2 rounded-full bg-[#0C0C0C] px-5 text-xs font-semibold text-white transition hover:bg-[#262626] ${focusRingClass}`}
            >
              <ScanLine aria-hidden="true" size={14} />
              Scan tanaman lain
            </Link>
            <Link
              href="/riwayat"
              className={`inline-flex h-11 items-center gap-2 rounded-full border border-[#E5E7E1] bg-white px-5 text-xs font-semibold text-[#2B2B2B] transition hover:border-[#C9D8BD] hover:bg-[#F5F8F1] ${focusRingClass}`}
            >
              <ArrowLeft aria-hidden="true" size={14} />
              Kembali ke riwayat
            </Link>
          </>
        }
      />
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
    <main className="flex min-h-screen flex-col bg-white text-[#171717]">
      <SiteNav user={user} onLogout={onLogout} />
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </div>
      <footer className="border-t border-[#E5E7E1] bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-[10px] text-[#8A8A8A] sm:px-6 sm:text-[11px] lg:px-8">
          <p>© 2026 AkuTani · Pemindaian Hama Tanaman</p>
          <p className="font-mono tracking-[0.14em] uppercase">
            Deteksi · Saran · Verifikasi
          </p>
        </div>
      </footer>
    </main>
  );
}
