import { ChartBar } from "lucide-react";
import type { KatalogTanaman } from "@/lib/katalog-tanaman";
import { PlantPhoto } from "@/components/plant-photo";

export function KatalogPlantCard({ plant }: { plant: KatalogTanaman }) {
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

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#ECECE6] bg-white shadow-[0_1px_2px_rgba(23,26,22,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#DCEAC0] hover:shadow-[0_10px_24px_rgba(23,26,22,0.08)]">
      <div className="relative h-40 w-full overflow-hidden bg-[#EDEFE6] sm:h-44">
        <PlantPhoto
          src={plant.image}
          alt={`Foto ${plant.name}`}
          className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
        />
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
          <Stat label="RH" value={plant.humidity} />
          <Stat label="Hujan" value={plant.rain} />
        </dl>

        <div className="mt-auto pt-3">
          <button
            type="button"
            aria-label={`Analisis ${plant.name}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#171A16] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171A16] sm:text-sm"
          >
            <ChartBar aria-hidden="true" size={15} />
            Analisis
          </button>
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
