import Link from "next/link";
import { ArrowRight, ChartBar, ChevronDown, Sparkles } from "lucide-react";
import type { KatalogTanaman } from "@/lib/katalog-tanaman";
import { PlantPhoto } from "@/components/plant-photo";

export function KatalogPlantCard({
  plant,
  highlight = false,
}: {
  plant: KatalogTanaman;
  highlight?: boolean;
}) {
  const scoreLabel = plant.score === null ? "—" : `${plant.score}%`;

  const badgeClass =
    plant.score === null
      ? "bg-[#F1F1EF] text-[#6B6B6B]"
      : plant.verdict === "limited"
        ? "bg-[#FDF3DE] text-[#8A5B00]"
        : plant.verdict === "suitable"
          ? "bg-[#E7F2D4] text-[#4B6B00]"
          : "bg-[#FBE9E7] text-[#B3261E]";

  const verdictLabel =
    plant.verdict === "limited"
      ? "Data terbatas"
      : plant.verdict === "suitable"
        ? "Cocok"
        : "Kurang cocok";

  const verdictClass =
    plant.verdict === "limited"
      ? "text-[#8A5B00]"
      : plant.verdict === "suitable"
        ? "text-[#4B6B00]"
        : "text-[#B3261E]";

  const sourceLabel = plant.verified
    ? "Terverifikasi"
    : plant.source === "GROUNDED"
      ? "Sumber terpercaya"
      : plant.source === "AI"
        ? "Profil AI"
        : "Kurasi";

  const sourceClass = plant.verified
    ? "border-[#CFE3AE] bg-[#F1F8EC] text-[#2F5B1E]"
    : plant.source === "GROUNDED"
      ? "border-[#DCEAC0] bg-[#F3F8E8] text-[#2F5B1E]"
      : plant.source === "AI"
        ? "border-[#E7E8E0] bg-[#F7F7F2] text-[#6B6B6B]"
        : "border-[#DCEAC0] bg-[#F7FBF0] text-[#4B6B00]";

  const infoRows = [
    { label: "Cahaya", value: plant.light },
    { label: "Kebutuhan air", value: plant.water },
    { label: "Angin maks.", value: plant.wind },
    { label: "Bulan tanam", value: plant.months },
    { label: "Toleransi hujan", value: plant.rain },
    { label: "Siklus tanam", value: plant.cycle },
    { label: "Batas suhu", value: plant.absoluteTemp },
  ].filter((row) => row.value && row.value !== "—");

  return (
    <article
      className={`app-card group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:border-[#CFE3AE] hover:shadow-[0_12px_28px_rgba(31,42,36,0.08)] ${
        highlight ? "border-[#8BD267] ring-2 ring-[#8BD267]/30" : ""
      }`}
    >
      <div className="relative h-44 w-full overflow-hidden bg-[#EBF4D3]">
        <PlantPhoto
          src={plant.image}
          alt={`Foto ${plant.name}`}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        {highlight ? (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#0E1511]/90 px-2.5 py-1 text-[10px] font-semibold text-[#8BD267] shadow-sm backdrop-blur">
            <Sparkles aria-hidden="true" size={11} />
            Baru ditambahkan
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-serif text-[20px] font-medium leading-tight tracking-[-0.01em] text-[#171717]">
              {plant.name}
            </h2>
            {plant.scientificName ? (
              <p className="truncate text-[12px] italic text-[#6B746D]">
                {plant.scientificName}
              </p>
            ) : null}
            <span
              className={`mt-2 inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${sourceClass}`}
            >
              {sourceLabel}
            </span>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1">
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeClass}`}
            >
              {scoreLabel}
            </span>
            <span className={`text-[10px] font-medium ${verdictClass}`}>
              {verdictLabel}
            </span>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-[12.5px] leading-relaxed text-[#6B746D]">
          {plant.description}
        </p>

        <dl className="mt-4 grid grid-cols-3 divide-x divide-[#E7E8E0] rounded-2xl bg-[#F7F7F2] py-2.5 text-center">
          <Stat label="Suhu" value={plant.temp} />
          <Stat
            label="Curah hujan"
            value={
              plant.rainfall === "—"
                ? "—"
                : plant.rainfall.replace(" mm/tahun", " mm")
            }
          />
          <Stat label="pH" value={plant.ph} />
        </dl>

        {infoRows.length > 0 ? (
          <dl className="mt-4 space-y-2 border-t border-[#EEF0EB] pt-4 text-[11px]">
            {infoRows.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-3"
              >
                <dt className="shrink-0 text-[#8A928B]">{row.label}</dt>
                <dd className="truncate text-right font-medium text-[#3A4238]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        {plant.soil && plant.soil !== "—" ? (
          <details className="group mt-4 rounded-2xl border border-[#E7E8E0] bg-[#FBFAF6] px-3.5 py-2.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-medium text-[#5B665F] [&::-webkit-details-marker]:hidden">
              Catatan tanah
              <ChevronDown
                aria-hidden="true"
                size={12}
                className="shrink-0 transition group-open:rotate-180"
              />
            </summary>
            <p className="mt-2 text-[11px] leading-relaxed text-[#6B6F6A]">
              {plant.soil}
            </p>
          </details>
        ) : null}

        <div className="mt-auto pt-4">
          <Link
            href={`/tanaman/${plant.slug}`}
            aria-label={`Analisis ${plant.name}`}
            className="app-btn-primary group/analisis w-full"
          >
            <ChartBar aria-hidden="true" size={15} />
            Analisis
            <ArrowRight
              aria-hidden="true"
              size={13}
              className="transition-transform group-hover/analisis:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-1.5">
      <dt className="text-[10px] text-[#8A928B] sm:text-[10.5px]">{label}</dt>
      <dd className="mt-1 text-[11.5px] font-semibold text-[#171717] sm:text-xs">
        {value}
      </dd>
    </div>
  );
}
