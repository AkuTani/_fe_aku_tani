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
          ? "bg-[#E8F3D6] text-[#4B6B00]"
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
        ? "border-[#E5E7E1] bg-[#F7F7F2] text-[#6B6B6B]"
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
      className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_1px_2px_rgba(23,26,22,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#DCEAC0] hover:shadow-[0_10px_24px_rgba(23,26,22,0.08)] ${
        highlight
          ? "border-[#8BD267] ring-2 ring-[#8BD267]/30"
          : "border-[#ECECE6]"
      }`}
    >
      <div className="relative h-40 w-full overflow-hidden bg-[#EDEFE6] sm:h-44">
        <PlantPhoto
          src={plant.image}
          alt={`Foto ${plant.name}`}
          className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
        />
        {highlight ? (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#171717]/90 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm backdrop-blur">
            <Sparkles aria-hidden="true" size={11} />
            Baru ditambahkan
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold tracking-tight text-[#171A16] sm:text-[17px]">
              {plant.name}
            </h2>
            {plant.scientificName ? (
              <p className="truncate text-xs italic text-[#8A928B]">
                {plant.scientificName}
              </p>
            ) : null}
            <span
              className={`mt-1.5 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${sourceClass}`}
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

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6B6F6A] sm:text-[13px]">
          {plant.description}
        </p>

        <dl className="mt-3 grid grid-cols-3 divide-x divide-[#E7E8E0] rounded-xl bg-[#F7F7F2] py-2 text-center">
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
          <dl className="mt-3 space-y-1.5 border-t border-[#F0F1EB] pt-3 text-[11px]">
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
          <details className="group mt-3 rounded-xl border border-[#ECECE6] bg-[#FBFAF6] px-3 py-2">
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

        <div className="mt-auto pt-3">
          <Link
            href={`/tanaman/${plant.slug}`}
            aria-label={`Analisis ${plant.name}`}
            className="group/analisis inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#171A16] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171A16] sm:text-sm"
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
    <div className="px-1">
      <dt className="text-[10px] text-[#8A928B] sm:text-[11px]">{label}</dt>
      <dd className="mt-0.5 text-[11px] font-semibold text-[#171A16] sm:text-xs">
        {value}
      </dd>
    </div>
  );
}
