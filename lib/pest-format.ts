import type { CSSProperties } from "react";
import type {
  PestDetection,
  PestRiskLevel,
  PestSourceRef,
} from "@/lib/api";
export function formatScanDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
export function formatPercent(value: number): string {
  const safe = Number.isFinite(value) ? clamp01(value) : 0;
  return `${Math.round(safe * 100)}%`;
}
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}
export function normalizeSources(sources: unknown): PestSourceRef[] {
  if (!Array.isArray(sources)) return [];
  const result: PestSourceRef[] = [];
  const seen = new Set<string>();
  for (const item of sources) {
    if (!item || typeof item !== "object") continue;
    const record = item as { title?: unknown; url?: unknown };
    const url = typeof record.url === "string" ? record.url.trim() : "";
    if (!/^https?:\/\//i.test(url) || seen.has(url)) continue;
    const title =
      typeof record.title === "string" && record.title.trim()
        ? record.title.trim()
        : url;
    seen.add(url);
    result.push({ title, url });
  }
  return result;
}
export type RiskMeta = {
  label: string;
  badge: string;
  dot: string;
  summary: string;
};
const RISK_META: Record<PestRiskLevel, RiskMeta> = {
  tidak_ada_hama: {
    label: "Tidak ada hama",
    badge: "bg-[#E8F3D6] text-[#4B6B00]",
    dot: "bg-[#6FA43A]",
    summary: "Tidak ada hama target yang terdeteksi pada foto.",
  },
  rendah: {
    label: "Risiko rendah",
    badge: "bg-[#E8F3D6] text-[#4B6B00]",
    dot: "bg-[#6FA43A]",
    summary: "Hama terdeteksi dengan risiko rendah.",
  },
  sedang: {
    label: "Risiko sedang",
    badge: "bg-[#FDF3DE] text-[#8A5B00]",
    dot: "bg-[#C4A03A]",
    summary: "Hama terdeteksi dengan risiko sedang.",
  },
  tinggi: {
    label: "Risiko tinggi",
    badge: "bg-[#FBE9E7] text-[#B3261E]",
    dot: "bg-[#D4544A]",
    summary: "Hama terdeteksi dengan risiko tinggi.",
  },
};
const UNKNOWN_RISK_META: RiskMeta = {
  label: "Belum dinilai",
  badge: "bg-[#F1F1EF] text-[#6B6B6B]",
  dot: "bg-[#A6A6A6]",
  summary: "Tingkat risiko belum dapat dinilai.",
};
export function riskMeta(level: PestRiskLevel | null | undefined): RiskMeta {
  if (level && level in RISK_META) return RISK_META[level];
  return UNKNOWN_RISK_META;
}
export type ClassSummary = {
  key: string;
  classKey: string;
  name: string;
  confidence: number;
  count: number;
  isPest: boolean | null;
};
export function summarizeClasses(detections: PestDetection[]): ClassSummary[] {
  const map = new Map<string, ClassSummary>();
  for (const detection of detections) {
    const normalized = detection.class_key.trim().toLowerCase();
    const key = normalized || `unknown-${detection.id}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      existing.confidence = Math.max(existing.confidence, detection.confidence);
      continue;
    }
    map.set(key, {
      key,
      classKey: detection.class_key,
      name: detection.pest?.name_id ?? detection.class_key,
      confidence: detection.confidence,
      count: 1,
      isPest: detection.pest ? detection.pest.is_pest : null,
    });
  }
  return [...map.values()].sort((a, b) => b.confidence - a.confidence);
}
export type Bbox = { x1: number; y1: number; x2: number; y2: number };
export function bboxStyle(bbox: Bbox): CSSProperties {
  const x1 = clamp01(bbox.x1);
  const y1 = clamp01(bbox.y1);
  const x2 = clamp01(Math.max(bbox.x1, bbox.x2));
  const y2 = clamp01(Math.max(bbox.y1, bbox.y2));
  return {
    left: `${x1 * 100}%`,
    top: `${y1 * 100}%`,
    width: `${Math.max(0, x2 - x1) * 100}%`,
    height: `${Math.max(0, y2 - y1) * 100}%`,
  };
}
export const BBOX_COLORS = [
  "#B3261E",
  "#B7791F",
  "#2E4A32",
  "#3F7D26",
  "#4B6B00",
  "#0A0A0A",
];
export function bboxColor(index: number): string {
  return BBOX_COLORS[index % BBOX_COLORS.length];
}
