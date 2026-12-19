"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  CircleAlert,
  CloudRain,
  Droplets,
  Info,
  Minus,
  RefreshCw,
  Sparkles,
  Sprout,
  Sun,
  Thermometer,
  Wind,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  getErrorMessage,
  getPlantForecast,
  getPlantSuitability,
  getPlants,
  type ForecastDay,
  type ForecastDayStatus,
  type PlantForecast,
  type PlantSuitability,
  type PlantSuitabilityCheck,
  type SuitabilityLocation,
} from "@/lib/api";
import {
  entryFromApi,
  plantSlug,
  type KatalogEntry,
} from "@/lib/katalog-tanaman";
import { PageLoader } from "@/components/page-loader";
import { PlantPhoto } from "@/components/plant-photo";
import { SiteNav } from "@/components/site-nav";
import { AppStage } from "@/components/app-3d/stage";

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const FIELD_META: Record<
  PlantSuitabilityCheck["field"],
  { label: string; icon: LucideIcon }
> = {
  temperature: { label: "Suhu", icon: Thermometer },
  humidity: { label: "Kelembapan", icon: Droplets },
  wind: { label: "Angin", icon: Wind },
  rain: { label: "Toleransi hujan", icon: CloudRain },
  light: { label: "Cahaya", icon: Sun },
  month: { label: "Bulan tanam", icon: CalendarDays },
};

const STATUS_META: Record<
  ForecastDayStatus,
  { label: string; badge: string; dot: string }
> = {
  suitable: {
    label: "Cocok",
    badge: "bg-[#E8F3D6] text-[#4B6B00]",
    dot: "bg-[#6FA43A]",
  },
  not_suitable: {
    label: "Kurang cocok",
    badge: "bg-[#FBE9E7] text-[#B3261E]",
    dot: "bg-[#D4544A]",
  },
  unknown: {
    label: "Belum tersedia",
    badge: "bg-[#F1F1EF] text-[#6B6B6B]",
    dot: "bg-[#A6A6A6]",
  },
};

const MARGINAL_META = {
  label: "Cocok dengan catatan",
  badge: "bg-[#FDF3DE] text-[#8A5B00]",
  dot: "bg-[#C4A03A]",
};

const CHECK_META: Record<
  PlantSuitabilityCheck["status"],
  { label: string; icon: LucideIcon; className: string }
> = {
  pass: { label: "Lolos", icon: Check, className: "text-[#2F7D32]" },
  warn: {
    label: "Perlu perhatian",
    icon: CircleAlert,
    className: "text-[#8A5B00]",
  },
  fail: { label: "Tidak lolos", icon: X, className: "text-[#B3261E]" },
  skipped: { label: "Data kosong", icon: Minus, className: "text-[#8A8A8A]" },
};

const WARNING_LABEL: Record<string, string> = {
  unverified_profile: "Profil tanaman belum diverifikasi manusia.",
  duplicate_profile: "Profil tanaman mirip dengan tanaman lain.",
  year_round_months: "Bulan tanam berlaku sepanjang tahun.",
  incomplete_profile:
    "Sebagian data tanaman belum tersedia; hasil memakai data yang ada.",
  marginal_conditions:
    "Sebagian kondisi di luar rentang optimal, tetapi masih dalam batas aman.",
  stale_forecast: "Prakiraan BMKG sudah kedaluwarsa.",
  partial_window: "Sebagian slot prakiraan belum tersedia.",
  partial_day: "Data prakiraan hari ini belum lengkap.",
  no_data: "Data prakiraan untuk tanggal ini belum tersedia.",
};

type AnalysisState = {
  entry: KatalogEntry | null;
  suitability: PlantSuitability | null;
  forecast: PlantForecast | null;
  loading: boolean;
  error: string;
  forecastError: string;
  notFound: boolean;
};

const INITIAL_STATE: AnalysisState = {
  entry: null,
  suitability: null,
  forecast: null,
  loading: true,
  error: "",
  forecastError: "",
  notFound: false,
};

function formatLocal(value: string | null): string {
  if (!value) return "—";

  const [datePart, timePart = ""] = value.split(" ");
  const [year, month, day] = datePart.split("-").map(Number);

  if (!year || !month || !day) return value;

  const [hour = 0, minute = 0] = timePart.split(":").map(Number);

  return `${day} ${MONTH_SHORT[month - 1] ?? ""} ${String(hour).padStart(
    2,
    "0",
  )}.${String(minute).padStart(2, "0")}`;
}

function formatWindow(window: {
  from: string | null;
  to: string | null;
}): string {
  if (!window.from && !window.to) return "Rentang prakiraan belum tersedia";
  return `${formatLocal(window.from)} – ${formatLocal(window.to)}`;
}

function formatDay(value: string, index: number): string {
  if (index === 0) return "Hari ini";
  if (index === 1) return "Besok";

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    timeZone: "UTC",
  });
}

function formatDateShort(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function formatLocation(location: SuitabilityLocation | null): string {
  if (!location) return "Lokasi lahan";

  return (
    [location.desa, location.kecamatan, location.kotkab]
      .filter(Boolean)
      .join(", ") || location.adm4
  );
}

function displayChecks(checks: PlantSuitabilityCheck[]) {
  return checks.filter((check) => check.field !== "humidity");
}

export function PlantAnalysisView({ slug }: { slug: string }) {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<AnalysisState>(INITIAL_STATE);

  useEffect(() => {
    let alive = true;
    const normalized = slug.trim().toLowerCase();

    (async () => {
      try {
        const plants = await getPlants();
        const plant = plants.find(
          (item) => plantSlug(item.canonical_name) === normalized,
        );

        if (!alive) return;

        if (!plant) {
          setState({ ...INITIAL_STATE, loading: false, notFound: true });
          return;
        }

        const entry = entryFromApi(plant);
        const [suitability, forecast] = await Promise.allSettled([
          getPlantSuitability(plant.id),
          getPlantForecast(plant.id, 3),
        ]);

        if (!alive) return;

        setState({
          entry,
          suitability:
            suitability.status === "fulfilled" ? suitability.value : null,
          forecast: forecast.status === "fulfilled" ? forecast.value : null,
          loading: false,
          error:
            suitability.status === "rejected"
              ? getErrorMessage(suitability.reason)
              : "",
          forecastError:
            forecast.status === "rejected"
              ? getErrorMessage(forecast.reason)
              : "",
          notFound: false,
        });
      } catch (caught) {
        if (!alive) return;

        setState({
          ...INITIAL_STATE,
          loading: false,
          error: getErrorMessage(caught),
        });
      }
    })();

    return () => {
      alive = false;
    };
  }, [slug, reloadKey]);

  function retry() {
    setState({ ...INITIAL_STATE });
    setReloadKey((key) => key + 1);
  }

  if (state.loading) {
    return <PageLoader label="Menyiapkan analisis tanaman..." />;
  }

  if (state.notFound) {
    return (
      <AnalysisShell>
        <div className="app-card mx-auto max-w-lg p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3F8E8] text-[#4B6B00]">
            <Sprout aria-hidden="true" size={26} />
          </span>
          <h1 className="mt-4 font-serif text-[26px] font-medium tracking-[-0.01em]">
            Tanaman tidak ditemukan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
            Tidak ada tanaman dengan slug{" "}
            <span className="font-mono text-[12px]">{slug}</span> di katalog
            AkuTani.
          </p>
          <Link href="/tanaman" className="app-btn-primary mt-5">
            <ArrowLeft aria-hidden="true" size={14} />
            Kembali ke katalog
          </Link>
        </div>
      </AnalysisShell>
    );
  }

  if (!state.entry) {
    return (
      <AnalysisShell>
        <div className="mx-auto max-w-lg rounded-[26px] border border-[#F0D9D2] bg-[#FDF7F5] p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#B3261E]">
            <CircleAlert aria-hidden="true" size={26} />
          </span>
          <h1 className="mt-4 font-serif text-[26px] font-medium tracking-[-0.01em]">
            Analisis belum bisa dimuat
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#7A5B54]">
            {state.error || "Terjadi kesalahan saat mengambil data tanaman."}
          </p>
          <button type="button" onClick={retry} className="app-btn-primary mt-5">
            <RefreshCw aria-hidden="true" size={14} />
            Coba lagi
          </button>
        </div>
      </AnalysisShell>
    );
  }

  return (
    <PlantAnalysisContent
      entry={state.entry}
      suitability={state.suitability}
      forecast={state.forecast}
      error={state.error}
      forecastError={state.forecastError}
      onRetry={retry}
    />
  );
}

function PlantAnalysisContent({
  entry,
  suitability,
  forecast,
  error,
  forecastError,
  onRetry,
}: {
  entry: KatalogEntry;
  suitability: PlantSuitability | null;
  forecast: PlantForecast | null;
  error: string;
  forecastError: string;
  onRetry: () => void;
}) {
  const sourceLabel = entry.verified
    ? "Terverifikasi"
    : entry.source === "GROUNDED"
      ? "Sumber terpercaya"
      : entry.source === "AI"
        ? "Profil AI"
        : "Kurasi";

  const stageTone: "good" | "warn" | "bad" = suitability
    ? suitability.suitable
      ? suitability.warnings.includes("marginal_conditions")
        ? "warn"
        : "good"
      : "bad"
    : "good";

  return (
    <AnalysisShell>
      <div data-app-reveal="hero" className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/tanaman"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B6B00] transition hover:gap-2.5"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Kembali ke katalog
        </Link>

        <button
          type="button"
          onClick={onRetry}
          className="app-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#2B2B2B] transition hover:text-[#3F7D26]"
        >
          <RefreshCw aria-hidden="true" size={13} />
          Perbarui analisis
        </button>
      </div>

      <section data-app-reveal="hero" className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="relative h-72 overflow-hidden rounded-[26px] border border-[#E7E8E0] bg-[#0c120f] shadow-[0_1px_2px_rgba(31,42,36,0.04)] lg:h-auto lg:min-h-[380px]">
          <div className="absolute inset-0">
            <AppStage
              variant="specimen"
              specimen={{ name: entry.name, tone: stageTone }}
              className="h-full w-full"
            />
          </div>
          <span className="absolute top-4 left-4 z-10 rounded-full border border-[#CFE3AE] bg-white/92 px-2.5 py-1 text-[10px] font-semibold text-[#2F5B1E] backdrop-blur">
            {sourceLabel}
          </span>
          <div className="absolute bottom-4 left-4 z-10 h-16 w-16 overflow-hidden rounded-2xl border border-white/20 bg-[#0E1511] shadow-[0_8px_24px_rgba(0,0,0,0.35)] sm:h-20 sm:w-20">
            <PlantPhoto
              src={entry.image}
              alt={`Foto ${entry.name}`}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="app-card p-6 sm:p-8">
          <p className="app-eyebrow text-[#4B6B00]">Analisis Kecocokan</p>
          <h1 className="mt-2 font-serif text-[clamp(2.1rem,4vw,3rem)] font-medium leading-[1.04] tracking-[-0.02em] text-[#171717]">
            {entry.name}
          </h1>
          {entry.scientificName ? (
            <p className="mt-1.5 text-sm italic text-[#7C9C3C]">
              {entry.scientificName}
            </p>
          ) : null}
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5E5E5E]">
            {entry.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <InfoChip label="Suhu optimal" value={entry.temp} />
            {entry.absoluteTemp !== "—" ? (
              <InfoChip label="Batas absolut" value={entry.absoluteTemp} />
            ) : null}
            {entry.rainfall !== "—" ? (
              <InfoChip label="Curah hujan" value={entry.rainfall} />
            ) : null}
            {entry.ph !== "—" ? (
              <InfoChip label="pH" value={entry.ph} />
            ) : null}
            <InfoChip label="Cahaya" value={entry.light} />
            {entry.water !== "—" ? (
              <InfoChip label="Air" value={entry.water} />
            ) : null}
            {entry.months !== "—" ? (
              <InfoChip label="Bulan tanam" value={entry.months} />
            ) : null}
          </div>
        </div>
      </section>

      <TodaySection suitability={suitability} error={error} onRetry={onRetry} />

      <ForecastSection
        forecast={forecast}
        error={forecastError}
        onRetry={onRetry}
      />

      <NeedsSection entry={entry} />

      <div data-app-reveal="section" className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#DCEAC0] bg-[#F3F8E8] p-5 sm:px-6">
        <p className="text-sm text-[#2F5B1E]">
          Bandingkan dengan tanaman lain untuk menemukan yang paling sesuai.
        </p>
        <Link href="/tanaman" className="app-btn-primary">
          Lihat semua tanaman
          <ArrowRight aria-hidden="true" size={14} />
        </Link>
      </div>
    </AnalysisShell>
  );
}

function TodaySection({
  suitability,
  error,
  onRetry,
}: {
  suitability: PlantSuitability | null;
  error: string;
  onRetry: () => void;
}) {
  if (!suitability) {
    return (
      <section data-app-reveal="section" className="mt-6 rounded-[26px] border border-[#F0D9D2] bg-[#FDF7F5] p-6 sm:p-7">
        <div className="flex items-start gap-3">
          <CircleAlert
            aria-hidden="true"
            size={18}
            className="mt-0.5 shrink-0 text-[#B3261E]"
          />
          <div>
            <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em]">
              Analisis hari ini belum tersedia
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#7A5B54]">
              {error || "Coba muat ulang analisis beberapa saat lagi."}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#E8C9C1] bg-white px-4 py-2 text-xs font-semibold text-[#B3261E] transition hover:bg-[#FFF8F5]"
            >
              <RefreshCw aria-hidden="true" size={13} />
              Coba lagi
            </button>
          </div>
        </div>
      </section>
    );
  }

  const status: ForecastDayStatus = suitability.suitable
    ? "suitable"
    : "not_suitable";
  const marginal = suitability.warnings.includes("marginal_conditions");
  const checks = displayChecks(suitability.checks);
  const judged = checks.filter(
    (check) => check.status !== "skipped",
  ).length;
  const passed = checks.filter((check) => check.status === "pass").length;
  const warned = checks.filter((check) => check.status === "warn").length;

  return (
    <section data-app-reveal="section" className="mt-6 overflow-hidden rounded-[26px] border border-[#E7E8E0] bg-white shadow-[0_1px_2px_rgba(31,42,36,0.04)]">
      <div className="instrument-panel flex flex-wrap items-start justify-between gap-4 rounded-t-[26px] border-b border-white/10 p-6 sm:p-7">
        <div>
          <p className="app-eyebrow text-[#8BD267]">Hasil hari ini</p>
          <h2 className="mt-2 font-serif text-[clamp(1.85rem,3vw,2.3rem)] font-medium leading-[1.05] tracking-[-0.02em] text-white">
            {suitability.suitable
              ? marginal
                ? "Cocok dengan catatan"
                : "Cocok untuk ditanam"
              : "Belum cocok untuk ditanam"}
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-relaxed text-white/55">
            <span>{formatLocation(suitability.location)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatWindow(suitability.window)}</span>
            <span aria-hidden="true">·</span>
            <span>{suitability.window.slots} slot prakiraan</span>
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <StatusBadge status={status} marginal={marginal} />
          <ConfidenceBadge confidence={suitability.confidence} dark />
        </div>
      </div>

      <div className="p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[19px] font-medium tracking-[-0.01em] text-[#171717]">
            Pemeriksaan kondisi
          </h3>
          <p className="text-[11px] text-[#8A928B]">
            {judged > 0
              ? `${passed} dari ${judged} pemeriksaan lolos${
                  warned > 0 ? `, ${warned} perlu perhatian` : ""
                }`
              : "Belum ada data yang bisa dinilai"}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {checks.map((check) => (
            <CheckCard key={check.field} check={check} />
          ))}
        </div>

        <Warnings warnings={suitability.warnings} />
      </div>
    </section>
  );
}

function ForecastSection({
  forecast,
  error,
  onRetry,
}: {
  forecast: PlantForecast | null;
  error: string;
  onRetry: () => void;
}) {
  if (!forecast) {
    return (
      <section data-app-reveal="section" className="app-card mt-6 p-6 sm:p-7">
        <h2 className="font-serif text-[23px] font-medium tracking-[-0.01em]">
          Prakiraan beberapa hari ke depan
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#6B6B6B]">
          {error || "Prakiraan belum tersedia."}
        </p>
        <button type="button" onClick={onRetry} className="app-btn-secondary mt-4">
          <RefreshCw aria-hidden="true" size={13} />
          Coba lagi
        </button>
      </section>
    );
  }

  const { summary } = forecast;

  return (
    <section data-app-reveal="section" className="mt-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[26px] font-medium tracking-[-0.01em] text-[#171717]">
            Prakiraan {summary.days} hari
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[#6B6B6B]">
            {summary.allSuitable
              ? summary.marginalDays > 0
                ? `Semua hari cocok, ${summary.marginalDays} hari dengan catatan.`
                : "Semua hari dalam prakiraan cocok untuk tanaman ini."
              : `${summary.suitableDays} hari cocok, ${summary.notSuitableDays} kurang cocok${
                  summary.marginalDays > 0
                    ? `, ${summary.marginalDays} dengan catatan`
                    : ""
                }${
                  summary.unknownDays > 0
                    ? `, ${summary.unknownDays} belum tersedia`
                    : ""
                }.`}
          </p>
        </div>
        <span className="app-glass-pill rounded-full px-3.5 py-1.5 text-[11px] text-[#5E6660]">
          {formatLocation(forecast.location)}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {forecast.days.map((day, index) => (
          <ForecastDayCard key={day.date} day={day} index={index} />
        ))}
      </div>

      {error ? (
        <p role="status" className="mt-3 text-[11px] text-[#B4442F]">
          {error}
        </p>
      ) : null}
    </section>
  );
}

function ForecastDayCard({ day, index }: { day: ForecastDay; index: number }) {
  const checks = displayChecks(day.checks);
  const judged = checks.filter(
    (check) => check.status !== "skipped",
  ).length;
  const passed = checks.filter((check) => check.status === "pass").length;
  const warned = checks.filter((check) => check.status === "warn").length;
  const marginal = day.warnings.includes("marginal_conditions");

  return (
    <article className="app-card flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="app-eyebrow text-[#8A928B]">
            {formatDay(day.date, index)}
          </p>
          <p className="mt-1 text-sm font-semibold">
            {formatDateShort(day.date)}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <StatusBadge status={day.status} marginal={marginal} />
          <ConfidenceBadge confidence={day.confidence} />
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-[#6B6B6B]">
        {formatWindow(day.window)}
      </p>
      <p className="mt-0.5 text-[11px] text-[#8A928B]">
        {day.window.slots} slot ·{" "}
        {judged > 0
          ? `${passed}/${judged} lolos${warned > 0 ? `, ${warned} perlu perhatian` : ""}`
          : "data belum cukup"}
      </p>

      <details className="group mt-4 border-t border-[#EEF0EB] pt-3">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-medium text-[#5B665F] [&::-webkit-details-marker]:hidden">
          Rincian pemeriksaan
          <ChevronDown
            aria-hidden="true"
            size={13}
            className="shrink-0 transition group-open:rotate-180"
          />
        </summary>
        <div className="mt-3 space-y-2">
          {checks.map((check) => (
            <CheckCard key={`${day.date}-${check.field}`} check={check} />
          ))}
        </div>
      </details>

      <Warnings warnings={day.warnings} />
    </article>
  );
}

function NeedsSection({ entry }: { entry: KatalogEntry }) {
  const rows = [
    { label: "Suhu optimal", value: entry.temp },
    { label: "Batas suhu absolut", value: entry.absoluteTemp },
    { label: "Curah hujan", value: entry.rainfall },
    { label: "pH tanah", value: entry.ph },
    { label: "Siklus tanam", value: entry.cycle },
    { label: "Toleransi hujan", value: entry.rain },
    { label: "Angin maksimum", value: entry.wind },
    { label: "Kebutuhan cahaya", value: entry.light },
    { label: "Kebutuhan air", value: entry.water },
    { label: "Bulan tanam", value: entry.months },
  ].filter((row) => row.value && row.value !== "—");

  return (
    <section data-app-reveal="section" className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="app-card p-6 sm:p-7">
        <h2 className="font-serif text-[23px] font-medium tracking-[-0.01em] text-[#171717]">
          Kebutuhan tumbuh
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#6B6B6B]">
          Profil agronomis dari database AkuTani.
        </p>

        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {rows.map((row) => (
            <div key={row.label} className="rounded-2xl bg-[#F7F7F2] px-4 py-3.5">
              <dt className="text-[11px] text-[#8A928B]">{row.label}</dt>
              <dd className="mt-1 text-sm font-semibold text-[#2B2B2B]">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="app-card p-6 sm:p-7">
        <h2 className="font-serif text-[23px] font-medium tracking-[-0.01em] text-[#171717]">
          Catatan tanah
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5E5E5E]">
          {entry.soil}
        </p>

        <div className="mt-5 rounded-[20px] border border-[#DCEAC0] bg-[#F3F8E8] p-4">
          <p className="app-eyebrow flex items-center gap-1.5 text-[#4B6B00]">
            <Sparkles aria-hidden="true" size={12} />
            Sumber data
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#5B6B3A]">
            {entry.verified
              ? "Profil tanaman sudah diverifikasi manusia."
              : entry.source === "GROUNDED"
                ? `Profil disusun dari GBIF dan FAO ECOCROP; bulan tanam dari Claude dan belum diverifikasi.${
                    entry.grounding ? ` Grounding: ${entry.grounding}.` : ""
                  }`
                : entry.source === "AI"
                  ? "Profil tanaman dibuat AI dan belum diverifikasi."
                  : "Profil tanaman hasil kurasi."}{" "}
            Kecocokan dihitung dari prakiraan BMKG untuk lokasi lahanmu.
          </p>
          {entry.citations.length > 0 ? (
            <ul className="mt-2 space-y-1 border-t border-[#DCEAC0] pt-2 text-[10px] leading-relaxed text-[#5B6B3A]">
              {entry.citations.slice(0, 3).map((citation) => (
                <li key={`${citation.source}-${citation.url}`}>
                  <a
                    href={citation.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-[#A8C77A] underline-offset-2 hover:text-[#2F5B1E]"
                  >
                    {citation.title}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function CheckCard({ check }: { check: PlantSuitabilityCheck }) {
  const field = FIELD_META[check.field];
  const status = CHECK_META[check.status];
  const FieldIcon = field.icon;
  const StatusIcon = status.icon;

  return (
    <div className="flex items-start gap-3 rounded-[18px] border border-[#E7E8E0] bg-[#FAFAF8] p-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#5B665F] ring-1 ring-[#E7E8E0]">
        <FieldIcon aria-hidden="true" size={16} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[13px] font-semibold text-[#2B2B2B]">
            {field.label}
          </p>
          <span
            className={`inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold ${status.className}`}
          >
            <StatusIcon aria-hidden="true" size={12} />
            {status.label}
          </span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[#6B6B6B]">
          {check.reason}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({
  status,
  marginal = false,
}: {
  status: ForecastDayStatus;
  marginal?: boolean;
}) {
  const meta =
    marginal && status === "suitable" ? MARGINAL_META : STATUS_META[status];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${meta.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

function ConfidenceBadge({
  confidence,
  dark = false,
}: {
  confidence: "low" | "normal" | "unknown";
  dark?: boolean;
}) {
  if (confidence === "unknown") return null;

  const low = confidence === "low";

  return (
    <span
      className={`text-[10px] font-medium ${
        dark
          ? low
            ? "text-[#F0C48A]"
            : "text-white/55"
          : low
            ? "text-[#8A5B00]"
            : "text-[#6B6B6B]"
      }`}
    >
      {low ? "Keyakinan rendah" : "Keyakinan normal"}
    </span>
  );
}

function Warnings({ warnings }: { warnings: string[] }) {
  const unique = [...new Set(warnings)];
  if (unique.length === 0) return null;

  return (
    <div className="mt-4 rounded-[18px] border border-[#F0E4C8] bg-[#FDF8EC] p-4">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8A5B00]">
        <Info aria-hidden="true" size={12} />
        Catatan
      </p>
      <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-[#7A5B12]">
        {unique.map((warning) => (
          <li key={warning}>• {WARNING_LABEL[warning] ?? warning}</li>
        ))}
      </ul>
    </div>
  );
}

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E8E0] bg-[#F7F7F2] px-3 py-1.5 text-[11px] text-[#8A928B]">
      {label}
      <span className="font-semibold text-[#2B2B2B]">{value}</span>
    </span>
  );
}

function AnalysisShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="app-canvas min-h-screen text-[#171717]">
      <SiteNav />
      <div className="mx-auto w-full max-w-[1320px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {children}
      </div>
    </main>
  );
}
