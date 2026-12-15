"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  FlaskConical,
  Info,
  Leaf,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import type {
  PestAdvice,
  PestAdviceRecommendation,
  PestDetection,
  PestScan,
  PestSourceRef,
} from "@/lib/api";
import { formatFileSize } from "@/lib/image-compress";
import {
  bboxColor,
  bboxStyle,
  clamp01,
  formatPercent,
  formatScanDate,
  normalizeSources,
  riskMeta,
  type RiskMeta,
} from "@/lib/pest-format";
import { PestDisclaimer } from "@/components/pest-disclaimer";

type PestCardModel = {
  key: string;
  classKey: string;
  name: string;
  scientificName: string | null;
  category: string | null;
  isPest: boolean | null;
  verified: boolean | null;
  confidence: number | null;
  count: number;
  reason: string | null;
  symptoms: string | null;
  affectedPlants: string | null;
  organic: string | null;
  chemical: string | null;
  prevention: string | null;
  sources: PestSourceRef[];
};

type PestScanResultProps = {
  scan: PestScan;
  imageSrc?: string | null;
  imageNote?: string;
  imageUnavailableNote?: string;
  actions?: React.ReactNode;
};

function buildPestCards(
  detections: PestDetection[],
  advice: PestAdvice | null,
): PestCardModel[] {
  const recommendations = Array.isArray(advice?.recommendations)
    ? advice.recommendations
    : [];
  const recByKey = new Map<string, PestAdviceRecommendation>();
  for (const recommendation of recommendations) {
    recByKey.set(recommendation.class_key.trim().toLowerCase(), recommendation);
  }
  const cards = new Map<string, PestCardModel>();

  for (const detection of detections) {
    const normalized = detection.class_key.trim().toLowerCase();
    const key = normalized || `unknown-${detection.id}`;
    const existing = cards.get(key);
    if (existing) {
      existing.count += 1;
      existing.confidence = Math.max(
        existing.confidence ?? 0,
        detection.confidence,
      );
      continue;
    }
    const pest = detection.pest;
    const recommendation = recByKey.get(normalized);
    const pestSources = normalizeSources(pest?.sources);
    cards.set(key, {
      key,
      classKey: detection.class_key,
      name: pest?.name_id ?? recommendation?.name_id ?? detection.class_key,
      scientificName: pest?.scientific_name ?? null,
      category: pest?.category ?? null,
      isPest: pest ? pest.is_pest : null,
      verified: pest ? pest.verified : null,
      confidence: detection.confidence,
      count: 1,
      reason: recommendation?.reason ?? null,
      symptoms: pest?.symptoms ?? null,
      affectedPlants: pest?.affected_plants ?? null,
      organic:
        pest?.organic_solution ?? recommendation?.organic_solution ?? null,
      chemical:
        pest?.chemical_solution ?? recommendation?.chemical_solution ?? null,
      prevention: pest?.prevention ?? recommendation?.prevention ?? null,
      sources:
        pestSources.length > 0
          ? pestSources
          : normalizeSources(recommendation?.sources),
    });
  }
  for (const [key, recommendation] of recByKey) {
    if (cards.has(key)) continue;
    cards.set(key, {
      key,
      classKey: recommendation.class_key,
      name: recommendation.name_id,
      scientificName: null,
      category: null,
      isPest: null,
      verified: null,
      confidence: null,
      count: 0,
      reason: recommendation.reason,
      symptoms: null,
      affectedPlants: null,
      organic: recommendation.organic_solution,
      chemical: recommendation.chemical_solution,
      prevention: recommendation.prevention,
      sources: normalizeSources(recommendation.sources),
    });
  }
  return [...cards.values()].sort(
    (left, right) => (right.confidence ?? -1) - (left.confidence ?? -1),
  );
}

export function PestScanResult({
  scan,
  imageSrc = scan.image_url,
  imageNote,
  imageUnavailableNote,
  actions,
}: PestScanResultProps) {
  const detections = useMemo(
    () => (Array.isArray(scan.detections) ? scan.detections : []),
    [scan.detections],
  );
  const advice = scan.advice;
  const risk = riskMeta(advice?.risk_level);
  const pestCards = useMemo(
    () => buildPestCards(detections, advice),
    [detections, advice],
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const activeId =
    selectedId !== null && detections.some((item) => item.id === selectedId)
      ? selectedId
      : (detections[0]?.id ?? null);
  const showImage = Boolean(imageSrc) && failedSrc !== imageSrc;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PestDisclaimer />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
        <div className="space-y-5">
          <PhotoPanel
            imageSrc={imageSrc}
            showImage={showImage}
            imageNote={imageNote}
            imageUnavailableNote={imageUnavailableNote}
            detections={detections}
            activeId={activeId}
            onError={() => setFailedSrc(imageSrc ?? null)}
          />
          <MetadataPanel scan={scan} />
        </div>
        <div className="space-y-5">
          <SummaryCard scan={scan} risk={risk} detections={detections} />
          <DetectionList
            detections={detections}
            activeId={activeId}
            onSelect={setSelectedId}
            canHighlight={showImage}
          />
        </div>
      </div>

      <PestCardsSection cards={pestCards} />

      {actions ? (
        <div className="flex flex-wrap items-center gap-2.5 border-t border-[#EEF0EB] pt-5">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

function PhotoPanel({
  imageSrc,
  showImage,
  imageNote,
  imageUnavailableNote,
  detections,
  activeId,
  onError,
}: {
  imageSrc: string | null;
  showImage: boolean;
  imageNote?: string;
  imageUnavailableNote?: string;
  detections: PestDetection[];
  activeId: number | null;
  onError: () => void;
}) {
  return (
    <section className="rounded-2xl border border-[#E5E7E1] bg-white p-3 sm:p-4">
      {showImage ? (
        <>
          <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-xl border border-[#EEF0EB] bg-[#F7F7F2]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc ?? ""}
              alt="Foto tanaman yang dipindai"
              onError={onError}
              className="block h-auto max-h-[70vh] w-auto max-w-full"
            />
            <div className="pointer-events-none absolute inset-0">
              {detections.map((detection, index) => {
                const active = detection.id === activeId;
                const color = bboxColor(index);
                const name = detection.pest?.name_id ?? detection.class_key;
                return (
                  <div
                    key={detection.id}
                    className="absolute border-solid transition-[border-width] duration-150"
                    style={{
                      ...bboxStyle(detection.bbox),
                      borderColor: color,
                      borderWidth: active ? 3 : 2,
                      backgroundColor: active ? `${color}2b` : "transparent",
                      opacity: active || activeId === null ? 1 : 0.72,
                    }}
                  >
                    <span
                      className="absolute top-0 left-0 max-w-[160px] truncate px-1.5 py-0.5 text-[10px] leading-tight font-semibold text-white"
                      style={{ backgroundColor: color }}
                    >
                      {index + 1}. {name} ·{" "}
                      {formatPercent(detection.confidence)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          {imageNote ? (
            <p className="mt-2.5 text-center text-[11px] text-[#8A928B]">
              {imageNote}
            </p>
          ) : null}
        </>
      ) : (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl bg-[#F7F7F2] px-6 py-10 text-center sm:min-h-[300px]">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#9AA29B] ring-1 ring-[#E5E7E1]">
            <ScanLine aria-hidden="true" size={20} />
          </span>
          <p className="mt-3 text-sm font-semibold text-[#2B2B2B]">
            Foto tidak tersedia
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#6B6B6B]">
            {imageUnavailableNote ??
              "Foto asli tidak tersedia. Kotak deteksi tidak ditampilkan, tetapi daftar deteksi dan saran tetap tersedia."}
          </p>
        </div>
      )}
    </section>
  );
}

function SummaryCard({
  scan,
  risk,
  detections,
}: {
  scan: PestScan;
  risk: RiskMeta;
  detections: PestDetection[];
}) {
  const advice = scan.advice;
  const warnings = Array.isArray(advice?.warnings)
    ? [...new Set(advice.warnings.filter((item) => item.trim().length > 0))]
    : [];
  return (
    <section className="rounded-2xl border border-[#E5E7E1] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#8A928B]">
            Hasil scan #{scan.id}
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#171717] sm:text-[22px]">
            Ringkasan temuan
          </h2>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${risk.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${risk.dot}`} />
          {risk.label}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#5E5E5E]">
        {advice?.summary?.trim() || risk.summary}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[#EDEFEA] pt-4 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-[#8A928B]">Deteksi</dt>
          <dd className="mt-0.5 font-semibold text-[#171717]">
            {detections.length}
          </dd>
        </div>
        <div>
          <dt className="text-[#8A928B]">Waktu scan</dt>
          <dd className="mt-0.5 font-medium text-[#171717]">
            {formatScanDate(scan.created_at)}
          </dd>
        </div>
        {scan.plant ? (
          <div>
            <dt className="text-[#8A928B]">Tanaman</dt>
            <dd className="mt-0.5 truncate font-medium text-[#171717]">
              {scan.plant.canonical_name}
            </dd>
          </div>
        ) : null}
      </dl>

      {warnings.length > 0 ? (
        <div className="mt-4 rounded-xl border border-[#F0E4C8] bg-[#FDF8EC] p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#8A5B00]">
            <Info aria-hidden="true" size={13} />
            Catatan model
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#7A5B12]">
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function DetectionList({
  detections,
  activeId,
  onSelect,
  canHighlight,
}: {
  detections: PestDetection[];
  activeId: number | null;
  onSelect: (id: number) => void;
  canHighlight: boolean;
}) {
  if (detections.length === 0) return null;
  return (
    <section className="rounded-2xl border border-[#E5E7E1] bg-white p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-[#171717]">
          Daftar deteksi
        </h2>
        <span className="text-[11px] text-[#8A928B]">
          {detections.length} objek
        </span>
      </div>
      <p className="mt-1 text-xs text-[#6B6B6B]">
        {canHighlight
          ? "Pilih baris untuk menyorot kotak pada foto."
          : "Objek yang dikenali model pada foto ini."}
      </p>
      <ul className="mt-3.5 space-y-2">
        {detections.map((detection, index) => {
          const active = canHighlight && detection.id === activeId;
          const color = bboxColor(index);
          const name = detection.pest?.name_id ?? detection.class_key;
          return (
            <li key={detection.id}>
              <button
                type="button"
                onClick={() => onSelect(detection.id)}
                disabled={!canHighlight}
                aria-pressed={canHighlight ? active : undefined}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                  active
                    ? "border-[#CFE3AE] bg-[#F7FAF4]"
                    : `border-[#ECECE6] bg-white ${
                        canHighlight
                          ? "hover:border-[#DCE5D3] hover:bg-[#FBFCF9]"
                          : "cursor-default"
                      }`
                }`}
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-semibold text-white"
                  style={{ backgroundColor: color }}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-semibold text-[#171717]">
                      {name}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-[#1F7A44] tabular-nums">
                      {formatPercent(detection.confidence)}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-[#8A928B]">
                    {detection.class_key}
                    {detection.pest
                      ? ` · ${detection.pest.is_pest ? "hama" : "bukan hama"}`
                      : " · belum ada di katalog"}
                  </span>
                  <span className="mt-2 block h-1 w-full overflow-hidden rounded-full bg-[#EEF0EA]">
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${Math.round(clamp01(detection.confidence) * 100)}%`,
                        backgroundColor: color,
                      }}
                    />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function MetadataPanel({ scan }: { scan: PestScan }) {
  const advice = scan.advice;
  const rows = [
    { label: "Model", value: scan.model_version || "—" },
    { label: "Status", value: scan.model_status ?? "—" },
    {
      label: "Latensi",
      value:
        typeof scan.latency_ms === "number" ? `${scan.latency_ms} ms` : "—",
    },
    {
      label: "Dimensi",
      value:
        scan.image.width && scan.image.height
          ? `${scan.image.width}×${scan.image.height} px`
          : "—",
    },
    { label: "Ukuran", value: formatFileSize(scan.image.size) },
    { label: "Request ID", value: scan.inference_request_id ?? "—" },
    {
      label: "Sumber saran",
      value: advice
        ? `${
            advice.source === "llm"
              ? `LLM ${advice.provider}`
              : "Fallback katalog"
          } · ${advice.prompt_version}`
        : "—",
    },
  ];
  return (
    <details className="group rounded-2xl border border-[#E5E7E1] bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-2xl px-5 py-3.5 text-xs font-medium text-[#5E5E5E] transition hover:bg-[#FBFCF9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26] [&::-webkit-details-marker]:hidden">
        Detail teknis pemindaian
        <ChevronDown
          aria-hidden="true"
          size={14}
          className="shrink-0 transition group-open:rotate-180"
        />
      </summary>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#EEF0EB] px-5 py-4 sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0">
            <dt className="text-[10px] font-medium text-[#8A928B]">
              {row.label}
            </dt>
            <dd
              className="mt-0.5 truncate text-xs font-medium text-[#2B2B2B]"
              title={row.value}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function PestCardsSection({ cards }: { cards: PestCardModel[] }) {
  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight text-[#171717] sm:text-2xl">
        Tindakan yang disarankan
      </h2>
      {cards.length === 0 ? (
        <div className="mt-4 max-w-3xl rounded-2xl border border-dashed border-[#DCEAC0] bg-white p-5 text-sm leading-relaxed text-[#6B6B6B] sm:p-6">
          Tidak ada hama yang dikenali dari katalog pada hasil scan ini. Tetap
          periksa tanaman secara langsung dan konsultasikan dengan penyuluh bila
          gejala berlanjut.
        </div>
      ) : (
        <div
          className={`mt-4 grid gap-4 ${
            cards.length > 1 ? "lg:grid-cols-2 lg:items-start" : "max-w-3xl"
          }`}
        >
          {cards.map((card) => (
            <PestCard key={card.key} card={card} />
          ))}
        </div>
      )}
    </section>
  );
}

function PestCard({ card }: { card: PestCardModel }) {
  const nonPest = card.isPest === false;
  const unknown = card.isPest === null;
  const hasDetails = Boolean(
    card.symptoms ||
      card.affectedPlants ||
      card.organic ||
      card.chemical ||
      card.prevention,
  );
  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#E5E7E1] bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                nonPest
                  ? "bg-[#F1F1EF] text-[#5E5E5E]"
                  : unknown
                    ? "bg-[#FDF3DE] text-[#8A5B00]"
                    : "bg-[#FBE9E7] text-[#B3261E]"
              }`}
            >
              {nonPest ? "Bukan hama" : unknown ? "Belum di katalog" : "Hama"}
            </span>
            {card.verified === true ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#4B6B00]">
                <ShieldCheck aria-hidden="true" size={11} />
                Terverifikasi
              </span>
            ) : card.verified === false ? (
              <span className="text-[10px] font-medium text-[#8A928B]">
                Katalog belum diverifikasi
              </span>
            ) : null}
            {card.category ? (
              <span className="text-[10px] font-medium text-[#8A928B]">
                {card.category}
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#171717]">
            {card.name}
          </h3>
          {card.scientificName ? (
            <p className="mt-0.5 text-xs italic text-[#8A928B]">
              {card.scientificName}
            </p>
          ) : null}
          {unknown ? (
            <p className="mt-1 font-mono text-[10px] text-[#8A928B]">
              class_key: {card.classKey}
            </p>
          ) : null}
        </div>
        {card.confidence !== null ? (
          <div className="shrink-0 text-right">
            <p className="text-[10px] font-medium text-[#8A928B]">
              Confidence
            </p>
            <p className="mt-0.5 text-lg leading-none font-semibold text-[#171717] tabular-nums">
              {formatPercent(card.confidence)}
            </p>
            {card.count > 1 ? (
              <p className="mt-1 text-[10px] text-[#8A928B]">
                {card.count} area
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {card.reason ? (
        <p className="mt-3 rounded-xl bg-[#F7FAF4] px-3.5 py-2.5 text-xs leading-relaxed text-[#3E4A34]">
          {card.reason}
        </p>
      ) : null}
      {nonPest ? (
        <p className="mt-3 text-xs leading-relaxed text-[#6B6B6B]">
          Objek ini terdeteksi tetapi bukan hama tanaman, jadi tidak perlu
          dikendalikan dengan pestisida.
        </p>
      ) : null}

      {hasDetails ? (
        <div className="mt-4 space-y-3.5 border-t border-[#F0F1EB] pt-4">
          {card.symptoms ? (
            <InfoBlock label="Gejala" value={card.symptoms} />
          ) : null}
          {card.affectedPlants ? (
            <InfoBlock
              label="Tanaman terdampak"
              value={card.affectedPlants}
            />
          ) : null}
          {card.organic ? (
            <SolutionBlock
              icon={<Leaf aria-hidden="true" size={13} />}
              title="Pengendalian organik"
              value={card.organic}
            />
          ) : null}
          {card.chemical ? (
            <SolutionBlock
              icon={<FlaskConical aria-hidden="true" size={13} />}
              title="Pengendalian kimia"
              value={card.chemical}
              note="Gunakan pestisida hanya sesuai label produk terdaftar dan konsultasikan dengan penyuluh pertanian."
            />
          ) : null}
          {card.prevention ? (
            <SolutionBlock
              icon={<ShieldCheck aria-hidden="true" size={13} />}
              title="Pencegahan"
              value={card.prevention}
            />
          ) : null}
        </div>
      ) : null}

      {card.sources.length > 0 ? (
        <div className="mt-4 border-t border-[#F0F1EB] pt-3.5">
          <p className="text-[11px] font-semibold text-[#8A928B]">Sumber</p>
          <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed">
            {card.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#1F7A44] underline decoration-[#CFE3AE] underline-offset-2 transition hover:text-[#18643A]"
                >
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold text-[#8A928B]">{label}</p>
      <p className="mt-1 text-xs leading-relaxed whitespace-pre-line text-[#4A4A4A]">
        {value}
      </p>
    </div>
  );
}

function SolutionBlock({
  icon,
  title,
  value,
  note,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  note?: string;
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1F7A44]">
        {icon}
        {title}
      </p>
      <p className="mt-1 text-xs leading-relaxed whitespace-pre-line text-[#4A4A4A]">
        {value}
      </p>
      {note ? (
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#8A5B00]">
          {note}
        </p>
      ) : null}
    </div>
  );
}
