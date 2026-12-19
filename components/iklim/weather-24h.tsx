"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Droplets, Thermometer, Wind } from "lucide-react";
import type { WeatherSlot } from "@/lib/api";
import {
  summarizeWeather,
  slotTimeLabel,
  WEATHER_METRICS,
  type WeatherMetric,
  type WeatherMetricKey,
} from "@/lib/iklim";

const CHART_WIDTH = 720;
const CHART_HEIGHT = 248;
const MARGIN = { top: 22, right: 18, bottom: 18, left: 44 };

function formatValue(metric: WeatherMetric, value: number | null) {
  return metric.format(value);
}

function smoothPath(points: Array<[number, number]>) {
  if (points.length === 0) return "";
  if (points.length === 1) {
    return `M ${points[0][0]} ${points[0][1]}`;
  }

  let path = `M ${points[0][0]} ${points[0][1]}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const before = points[index - 1] ?? points[index];
    const current = points[index];
    const next = points[index + 1];
    const after = points[index + 2] ?? next;
    const controlOneX = current[0] + (next[0] - before[0]) / 6;
    const controlOneY = current[1] + (next[1] - before[1]) / 6;
    const controlTwoX = next[0] - (after[0] - current[0]) / 6;
    const controlTwoY = next[1] - (after[1] - current[1]) / 6;
    path += ` C ${controlOneX} ${controlOneY}, ${controlTwoX} ${controlTwoY}, ${next[0]} ${next[1]}`;
  }
  return path;
}

export function Weather24h({
  slots,
  stale,
}: {
  slots: WeatherSlot[];
  stale: boolean;
}) {
  const [metricKey, setMetricKey] = useState<WeatherMetricKey>("temp");
  const [activeIndex, setActiveIndex] = useState(0);
  const chartRef = useRef<HTMLDivElement>(null);

  const metric =
    WEATHER_METRICS.find((item) => item.key === metricKey) ??
    WEATHER_METRICS[0];
  const safeIndex = Math.min(activeIndex, Math.max(0, slots.length - 1));
  const activeSlot = slots[safeIndex] ?? null;
  const insights = useMemo(() => summarizeWeather(slots), [slots]);

  const values = slots.map((slot) => metric.value(slot));
  const numericValues = values.filter(
    (value): value is number => value !== null && Number.isFinite(value),
  );

  const chart = useMemo(() => {
    if (slots.length === 0 || numericValues.length === 0) return null;

    const innerWidth = CHART_WIDTH - MARGIN.left - MARGIN.right;
    const innerHeight = CHART_HEIGHT - MARGIN.top - MARGIN.bottom;
    const baseline = MARGIN.top + innerHeight;

    let min = metric.min ?? Math.min(...numericValues);
    let max = metric.max ?? Math.max(...numericValues);
    if (metric.min === undefined || metric.max === undefined) {
      const span = max - min;
      const padding = span > 0 ? span * 0.18 : 1;
      if (metric.min === undefined) min -= padding;
      if (metric.max === undefined) max += padding;
    }
    if (max <= min) max = min + 1;

    const xAt = (index: number) =>
      slots.length === 1
        ? MARGIN.left + innerWidth / 2
        : MARGIN.left + (index / (slots.length - 1)) * innerWidth;
    const yAt = (value: number) =>
      MARGIN.top + innerHeight - ((value - min) / (max - min)) * innerHeight;

    const pointEntries: Array<{
      slotIndex: number;
      point: [number, number];
    }> = [];
    values.forEach((value, index) => {
      if (value === null) return;
      pointEntries.push({ slotIndex: index, point: [xAt(index), yAt(value)] });
    });
    const points = pointEntries.map((entry) => entry.point);

    const barWidth = Math.min(
      44,
      Math.max(14, (innerWidth / Math.max(1, slots.length)) * 0.48),
    );
    const bars = values
      .map((value, index) => {
        if (value === null) return null;
        const x = xAt(index) - barWidth / 2;
        const y = yAt(value);
        return {
          index,
          x,
          y,
          width: barWidth,
          height: Math.max(2, baseline - y),
        };
      })
      .filter((item) => item !== null);

    const linePath = smoothPath(points);
    const lastPoint = points[points.length - 1];
    const firstPoint = points[0];
    const areaPath =
      points.length > 1 && firstPoint && lastPoint
        ? `${linePath} L ${lastPoint[0]} ${baseline} L ${firstPoint[0]} ${baseline} Z`
        : "";

    const ticks = [0, 0.5, 1].map((ratio) => ({
      value: min + (max - min) * ratio,
      y: baseline - innerHeight * ratio,
    }));

    return {
      xAt,
      yAt,
      baseline,
      dotPoints: pointEntries,
      bars,
      linePath,
      areaPath,
      ticks,
      innerWidth,
      innerHeight,
    };
  }, [metric, numericValues, slots.length, values]);

  useEffect(() => {
    const root = chartRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const line = root.querySelector<SVGPathElement>(".chart-line");
      const area = root.querySelector<SVGPathElement>(".chart-area");
      const bars = root.querySelectorAll<SVGRectElement>(".chart-bar");
      const dots = root.querySelectorAll<SVGCircleElement>(".chart-dot");

      if (line) {
        const length = line.getTotalLength();
        gsap.fromTo(
          line,
          { strokeDasharray: length, strokeDashoffset: length },
          {
            strokeDashoffset: 0,
            duration: 0.95,
            ease: "power2.out",
          },
        );
      }
      if (area) {
        gsap.fromTo(
          area,
          { opacity: 0 },
          { opacity: 1, duration: 0.7, delay: 0.18, ease: "power2.out" },
        );
      }
      bars.forEach((bar, index) => {
        const y = Number(bar.dataset.y || 0);
        const height = Number(bar.dataset.height || 0);
        gsap.fromTo(
          bar,
          { attr: { y: y + height, height: 0 } },
          {
            attr: { y, height },
            duration: 0.65,
            delay: index * 0.06,
            ease: "power3.out",
          },
        );
      });
      dots.forEach((dot, index) => {
        const radius = Number(dot.dataset.r || 3.5);
        gsap.fromTo(
          dot,
          { attr: { r: 0 }, opacity: 0 },
          {
            attr: { r: radius },
            opacity: 1,
            duration: 0.35,
            delay: 0.25 + index * 0.045,
            ease: "back.out(2)",
          },
        );
      });
    }, root);

    return () => {
      ctx.revert();
    };
  }, [metricKey, slots]);

  if (slots.length === 0) {
    return (
      <div className="rounded-[20px] border border-dashed border-[#DCEAC0] bg-[#F7F7F2] p-6 text-sm leading-relaxed text-[#6B6B6B]">
        Prakiraan 24 jam belum tersedia untuk lokasi ini.
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Pilih parameter cuaca"
          className="flex flex-wrap gap-1.5"
        >
          {WEATHER_METRICS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={metricKey === item.key}
              onClick={() => setMetricKey(item.key)}
              className={`focus-ring app-nav-link inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                metricKey === item.key ? "app-nav-link-active" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </button>
          ))}
        </div>
        {stale ? (
          <span className="rounded-full border border-[#F0E4C8] bg-[#FDF8EC] px-3 py-1.5 text-[10px] font-semibold text-[#7A5B12]">
            Data slot terdekat
          </span>
        ) : null}
      </div>

      <div ref={chartRef} className="mt-4 text-[#8A928B]">
        {chart ? (
          <svg
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            className="h-auto w-full overflow-visible"
            role="img"
            aria-label={`Grafik ${metric.label} 24 jam ke depan`}
          >
            <defs>
              <linearGradient
                id={`area-${metric.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={metric.color}
                  stopOpacity="0.28"
                />
                <stop
                  offset="100%"
                  stopColor={metric.color}
                  stopOpacity="0"
                />
              </linearGradient>
            </defs>

            {chart.ticks.map((tick, index) => (
              <g key={index}>
                <line
                  x1={MARGIN.left}
                  x2={CHART_WIDTH - MARGIN.right}
                  y1={tick.y}
                  y2={tick.y}
                  stroke="currentColor"
                  strokeOpacity={0.14}
                  strokeDasharray={index === 0 ? undefined : "3 5"}
                />
                <text
                  x={MARGIN.left - 8}
                  y={tick.y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="currentColor"
                  opacity={0.75}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {Math.round(tick.value)}
                </text>
              </g>
            ))}

            {activeSlot ? (
              <line
                x1={chart.xAt(safeIndex)}
                x2={chart.xAt(safeIndex)}
                y1={MARGIN.top - 6}
                y2={chart.baseline}
                stroke="currentColor"
                strokeOpacity={0.3}
                strokeDasharray="3 4"
              />
            ) : null}

            {metric.kind === "line" ? (
              <>
                {chart.areaPath ? (
                  <path
                    className="chart-area"
                    d={chart.areaPath}
                    fill={`url(#area-${metric.key})`}
                  />
                ) : null}
                {chart.linePath ? (
                  <path
                    className="chart-line"
                    d={chart.linePath}
                    fill="none"
                    stroke={metric.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : null}
                {chart.dotPoints.map((entry) => {
                  const isActive = entry.slotIndex === safeIndex;
                  return (
                    <circle
                      key={entry.slotIndex}
                      className="chart-dot"
                      data-r={isActive ? 5 : 3.5}
                      cx={entry.point[0]}
                      cy={entry.point[1]}
                      r={isActive ? 5 : 3.5}
                      fill={isActive ? metric.color : "#ffffff"}
                      stroke={metric.color}
                      strokeWidth="2"
                    />
                  );
                })}
              </>
            ) : (
              chart.bars.map((bar) => {
                const isActive = bar.index === safeIndex;
                return (
                  <rect
                    key={bar.index}
                    className="chart-bar"
                    data-y={bar.y}
                    data-height={bar.height}
                    x={bar.x}
                    y={bar.y}
                    width={bar.width}
                    height={bar.height}
                    rx={6}
                    fill={metric.color}
                    opacity={isActive ? 1 : 0.55}
                  />
                );
              })
            )}
          </svg>
        ) : (
          <div className="flex h-[180px] items-center justify-center rounded-[18px] border border-dashed border-[#E7E8E0] bg-[#F7F7F2] text-xs text-[#8A928B]">
            Data {metric.label.toLowerCase()} belum tersedia pada slot ini.
          </div>
        )}
      </div>

      <div className="scrollbar-hide mt-2 flex gap-1.5 overflow-x-auto pb-1">
        {slots.map((slot, index) => {
          const isActive = index === safeIndex;
          return (
            <button
              key={`${slot.time}-${index}`}
              type="button"
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
              aria-label={`Pukul ${slotTimeLabel(slot)}, ${slot.description}`}
              className={`focus-ring shrink-0 rounded-full px-3 py-1.5 font-mono text-[10px] font-semibold transition ${
                isActive
                  ? "bg-[#0A0A0A] text-white"
                  : "bg-[#F7F7F2] text-[#6B6B6B] hover:text-[#171717]"
              }`}
            >
              {slotTimeLabel(slot)}
            </button>
          );
        })}
      </div>

      {activeSlot ? (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[18px] border border-[#E7E8E0] bg-[#F7F7F2] px-4 py-3">
          <div className="min-w-0">
            <p className="app-eyebrow text-[#8A928B]">
              Pukul {slotTimeLabel(activeSlot)}
            </p>
            <p className="mt-1 text-sm font-semibold text-[#171717]">
              {activeSlot.description}
            </p>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2 text-[11px] text-[#5E5E5E]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E8E0] bg-white/80 px-2.5 py-1">
              <Thermometer
                aria-hidden="true"
                size={12}
                className="text-[#4B6B00]"
              />
              {formatValue(WEATHER_METRICS[0], activeSlot.temp)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E8E0] bg-white/80 px-2.5 py-1">
              <Droplets
                aria-hidden="true"
                size={12}
                className="text-[#4B6B00]"
              />
              {formatValue(WEATHER_METRICS[2], activeSlot.humidity)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E8E0] bg-white/80 px-2.5 py-1">
              <Wind
                aria-hidden="true"
                size={12}
                className="text-[#4B6B00]"
              />
              {formatValue(WEATHER_METRICS[1], activeSlot.wind)}
            </span>
          </div>
        </div>
      ) : null}

      {insights.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {insights.slice(0, 4).map((insight) => (
            <li
              key={insight}
              className="inline-flex items-center gap-2 rounded-full border border-[#DCEAC0] bg-[#F3F8E8] px-3 py-1.5 text-[11px] text-[#2F5B1E]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#8BD267]" />
              {insight}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
