"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  RefreshCw,
  ScanLine,
} from "lucide-react";
import {
  getErrorMessage,
  listPestScans,
  type PestScan,
  type PestScanList,
} from "@/lib/api";
import {
  formatPercent,
  formatScanDate,
  riskMeta,
  summarizeClasses,
} from "@/lib/pest-format";
import { useSession, logoutSession } from "@/lib/use-session";
import { SiteNav } from "@/components/site-nav";
import { PageLoader } from "@/components/page-loader";

const PAGE_SIZE = 10;
const focusRingClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26]";

export function PestHistoryView() {
  const router = useRouter();
  const { user, loading: userLoading } = useSession();
  const [data, setData] = useState<PestScanList | null>(null);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const next = await listPestScans({ page, limit: PAGE_SIZE });
        if (alive) setData(next);
      } catch (caught) {
        if (alive) setError(getErrorMessage(caught));
      } finally {
        if (alive) setLoading(false);
      }
    }
    void load();
    return () => {
      alive = false;
    };
  }, [page, reloadKey]);

  async function handleLogout() {
    await logoutSession();
    router.replace("/login");
    router.refresh();
  }

  function goToPage(nextPage: number) {
    const totalPages = Math.max(1, data?.total_pages ?? 1);
    const target = Math.min(Math.max(nextPage, 1), totalPages);
    if (target === page) return;
    setPage(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (userLoading || !user) {
    return <PageLoader label="Menyiapkan riwayat scan..." />;
  }

  const items = data?.items ?? [];
  const currentPage = data?.page ?? page;
  const totalPages = data?.total_pages ?? 1;

  return (
    <main className="flex min-h-screen flex-col bg-white text-[#171717]">
      <SiteNav user={user} onLogout={handleLogout} />

      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight text-[#171717] sm:text-4xl">
              Riwayat Pemindaian
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#6B6B6B] sm:text-[15px]">
              Semua hasil scan yang pernah Anda kirim. Buka detail untuk melihat
              kotak deteksi, kartu hama, dan saran pengendalian.
            </p>
          </div>
          <Link
            href="/pindai"
            className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#0C0C0C] px-5 text-xs font-semibold text-white transition hover:bg-[#262626] ${focusRingClass}`}
          >
            <ScanLine aria-hidden="true" size={14} />
            Scan baru
          </Link>
        </div>

        <div className="mt-6">
          {loading ? (
            <HistorySkeleton />
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-[#F0D9D2] bg-[#FDF7F5] p-6 sm:p-7"
            >
              <div className="flex items-start gap-3">
                <CircleAlert
                  aria-hidden="true"
                  size={18}
                  className="mt-0.5 shrink-0 text-[#B4442F]"
                />
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-[#171717]">
                    Riwayat belum bisa dimuat
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#7A5B54]">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className={`mt-3 inline-flex h-11 items-center gap-2 rounded-full border border-[#E8C9C1] bg-white px-4 text-xs font-semibold text-[#B4442F] transition hover:bg-[#FFF8F5] ${focusRingClass}`}
                  >
                    <RefreshCw aria-hidden="true" size={13} />
                    Coba lagi
                  </button>
                </div>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCEAC0] bg-white px-6 py-12 text-center">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9F4E9] text-[#1F7A44]">
                <ScanLine aria-hidden="true" size={20} />
              </span>
              <p className="mt-3 text-base font-semibold tracking-tight text-[#171717]">
                Belum ada riwayat scan
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-[#6B6B6B]">
                Mulai dengan mengambil foto tanaman yang dicurigai terserang
                hama. Hasil scan akan tersimpan otomatis di sini.
              </p>
              <Link
                href="/pindai"
                className={`mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-[#0C0C0C] px-5 text-xs font-semibold text-white transition hover:bg-[#262626] ${focusRingClass}`}
              >
                <ScanLine aria-hidden="true" size={14} />
                Mulai pindai
              </Link>
            </div>
          ) : (
            <>
              <ul className="space-y-2.5">
                {items.map((scan) => (
                  <ScanListCard key={scan.id} scan={scan} />
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#8A928B]">
                  {data?.total ?? items.length} scan tersimpan
                  {data && data.total_pages > 1
                    ? ` · halaman ${currentPage} dari ${totalPages}`
                    : ""}
                </p>
                {data && data.total_pages > 1 ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage <= 1 || loading}
                      className={`inline-flex h-11 items-center gap-1.5 rounded-full border border-[#E5E7E1] bg-white px-4 text-xs font-semibold text-[#2B2B2B] transition hover:border-[#C9D8BD] hover:bg-[#F5F8F1] disabled:cursor-not-allowed disabled:opacity-40 ${focusRingClass}`}
                    >
                      <ChevronLeft aria-hidden="true" size={14} />
                      Sebelumnya
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage >= totalPages || loading}
                      className={`inline-flex h-11 items-center gap-1.5 rounded-full border border-[#E5E7E1] bg-white px-4 text-xs font-semibold text-[#2B2B2B] transition hover:border-[#C9D8BD] hover:bg-[#F5F8F1] disabled:cursor-not-allowed disabled:opacity-40 ${focusRingClass}`}
                    >
                      Berikutnya
                      <ChevronRight aria-hidden="true" size={14} />
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          )}
        </div>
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

function ScanListCard({ scan }: { scan: PestScan }) {
  const risk = riskMeta(scan.advice?.risk_level);
  const detections = Array.isArray(scan.detections) ? scan.detections : [];
  const top = summarizeClasses(detections)[0];
  return (
    <li>
      <Link
        href={`/riwayat/${scan.id}`}
        className={`group flex items-center gap-3.5 rounded-2xl border border-[#E5E7E1] bg-white p-3.5 transition hover:border-[#C9D8BD] hover:shadow-[0_8px_20px_rgba(20,40,25,0.06)] sm:gap-4 sm:p-4 ${focusRingClass}`}
      >
        <ScanThumbnail src={scan.image_url} alt={`Foto scan #${scan.id}`} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="text-[11px] text-[#8A928B]">
              Scan #{scan.id} · {formatScanDate(scan.created_at)}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${risk.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${risk.dot}`} />
              {risk.label}
            </span>
          </div>
          <h2 className="mt-1 truncate text-[15px] font-semibold tracking-tight text-[#171717] sm:text-base">
            {top ? top.name : "Tidak ada hama terdeteksi"}
          </h2>
          <p className="mt-0.5 truncate text-xs text-[#6B6B6B]">
            {top
              ? `${formatPercent(top.confidence)} confidence · ${scan.detection_count} deteksi`
              : `${scan.detection_count} deteksi`}
            {scan.plant ? ` · ${scan.plant.canonical_name}` : ""}
          </p>
          <p className="mt-1 line-clamp-1 text-[11px] leading-relaxed text-[#8A8A8A]">
            {scan.advice?.summary ?? "Ringkasan saran belum tersedia."}
          </p>
        </div>
        <ChevronRight
          aria-hidden="true"
          size={18}
          className="hidden shrink-0 text-[#A6ADA1] transition group-hover:translate-x-0.5 group-hover:text-[#1F7A44] sm:block"
        />
      </Link>
    </li>
  );
}

function ScanThumbnail({ src, alt }: { src: string | null; alt: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;
  return (
    <div
      title={showImage ? undefined : "Foto tidak tersedia"}
      className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EEF0EB] bg-[#F7F7F2] text-[#9AA29B] sm:h-20 sm:w-20"
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src ?? ""}
          alt={alt}
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          <ScanLine aria-hidden="true" size={20} />
          <span className="sr-only">Foto tidak tersedia</span>
        </>
      )}
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div className="space-y-2.5" role="status" aria-label="Memuat riwayat scan">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3.5 rounded-2xl border border-[#ECECE6] bg-white p-3.5 sm:gap-4 sm:p-4"
        >
          <div className="h-16 w-16 shrink-0 animate-pulse rounded-xl bg-[#EDEFE6] sm:h-20 sm:w-20" />
          <div className="flex-1 space-y-2.5">
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#F1F2EC]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#EDEFE6]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#F1F2EC]" />
          </div>
        </div>
      ))}
    </div>
  );
}
