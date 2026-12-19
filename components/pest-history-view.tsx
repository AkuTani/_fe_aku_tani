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
import { AppFooter } from "@/components/app-footer";
import { AppStage } from "@/components/app-3d/stage";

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
    <main className="app-canvas flex min-h-screen flex-col text-[#171717]">
      <SiteNav user={user} onLogout={handleLogout} />

      <div className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div data-app-reveal="hero" className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-serif text-[clamp(2.1rem,4vw,2.9rem)] font-medium leading-[1.03] tracking-[-0.02em] text-[#171717]">
              Riwayat <em className="italic text-[#9A4A2C]">Pemindaian</em>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B6B6B] sm:text-[15px]">
              Semua hasil scan yang pernah Anda kirim. Buka detail untuk melihat
              kotak deteksi, kartu hama, dan saran pengendalian.
            </p>
          </div>
          <Link
            href="/pindai"
            className={`app-btn-primary h-11 shrink-0 px-5 ${focusRingClass}`}
          >
            <ScanLine aria-hidden="true" size={14} />
            Scan baru
          </Link>
        </div>

        <div data-app-reveal="hero" className="mt-6 overflow-hidden rounded-[26px] border border-[#E7E8E0] bg-[#E6EDE3] shadow-[0_14px_34px_rgba(31,42,36,0.08)]">
          <AppStage variant="history" className="h-[200px] sm:h-[240px]" />
        </div>

        <div data-app-reveal="section" className="mt-6">
          {loading ? (
            <HistorySkeleton />
          ) : error ? (
            <div
              role="alert"
              className="rounded-[26px] border border-[#F0D9D2] bg-[#FDF7F5] p-6 sm:p-7"
            >
              <div className="flex items-start gap-3">
                <CircleAlert
                  aria-hidden="true"
                  size={18}
                  className="mt-0.5 shrink-0 text-[#B4442F]"
                />
                <div>
                  <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-[#171717]">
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
            <div className="rounded-[26px] border border-dashed border-[#DCEAC0] bg-white px-6 py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F8E8] text-[#4B6B00]">
                <ScanLine aria-hidden="true" size={20} />
              </span>
              <p className="mt-3 font-serif text-[24px] font-medium tracking-[-0.01em] text-[#171717]">
                Belum ada riwayat scan
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-[#6B6B6B]">
                Mulai dengan mengambil foto tanaman yang dicurigai terserang
                hama. Hasil scan akan tersimpan otomatis di sini.
              </p>
              <Link
                href="/pindai"
                className={`mt-4 app-btn-primary h-11 px-5 ${focusRingClass}`}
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
                      className={`app-btn-secondary h-11 px-4 disabled:cursor-not-allowed disabled:opacity-40 ${focusRingClass}`}
                    >
                      <ChevronLeft aria-hidden="true" size={14} />
                      Sebelumnya
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage >= totalPages || loading}
                      className={`app-btn-secondary h-11 px-4 disabled:cursor-not-allowed disabled:opacity-40 ${focusRingClass}`}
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

      <AppFooter
        label="© 2026 AkuTani · Pemindaian Hama Tanaman"
        tagline="Deteksi · Saran · Verifikasi"
      />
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
        className={`app-card group flex items-center gap-3.5 p-3.5 transition hover:-translate-y-0.5 hover:border-[#CFE3AE] hover:shadow-[0_12px_28px_rgba(31,42,36,0.08)] sm:gap-4 sm:p-4 ${focusRingClass}`}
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
          <h2 className="mt-1 truncate font-serif text-[19px] font-medium tracking-[-0.01em] text-[#171717]">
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
      className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E7E8E0] bg-[#F7F7F2] text-[#8A928B] sm:h-20 sm:w-20"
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
          className="app-card flex items-center gap-3.5 p-3.5 sm:gap-4 sm:p-4"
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
