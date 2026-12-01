import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { DemoPlant } from "@/lib/plants";
import { PlantPhoto } from "@/components/plant-photo";

type HomePlantCardProps = {
  plant: DemoPlant;
  photo?: string;
};

export function HomePlantCard({ plant, photo }: HomePlantCardProps) {
  return (
    <Link
      href={`/tanaman/${plant.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[#E7E8E0] bg-white shadow-[0_1px_2px_rgba(31,42,36,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#CFE3AE] hover:shadow-[0_12px_28px_rgba(31,42,36,0.08)]"
    >
      <div className="relative h-44 w-full overflow-hidden bg-[#EBF4D3] sm:h-48">
        <PlantPhoto
          src={photo ?? plant.image}
          alt={`Foto ${plant.name}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-xl font-bold tracking-tight text-[#1F2A24]">
          {plant.name}
        </h3>
        <p className="mt-0.5 text-xs italic text-[#7C9C3C]">
          {plant.scientificName}
        </p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#6B746D]">
          {plant.description}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-[#F6F7F1] p-4">
          <Stat label="Suhu ideal" value={`${plant.tempMin}–${plant.tempMax} °C`} />
          <Stat
            label="Kelembapan"
            value={`${plant.humidityMin}–${plant.humidityMax}%`}
          />
          <Stat label="Kebutuhan air" value={plant.water} />
          <Stat label="Kebutuhan cahaya" value={plant.light} />
        </dl>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-[11px] text-[#9AA29B]">Contoh data</span>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B6B00]">
            Lihat detail
            <ArrowRight
              aria-hidden="true"
              size={15}
              className="transition group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] text-[#8A928B]">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-[#1F2A24]">{value}</dd>
    </div>
  );
}
