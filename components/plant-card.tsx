import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { DemoPlant } from "@/lib/plants";
import { PlantPhoto } from "@/components/plant-photo";

export function PlantCard({ plant }: { plant: DemoPlant }) {
  return (
    <Link
      href={`/tanaman/${plant.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[#E7E8E0] bg-white shadow-[0_1px_2px_rgba(31,42,36,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#CFE3AE] hover:shadow-[0_12px_28px_rgba(31,42,36,0.08)]"
    >
      <div className="relative h-44 w-full overflow-hidden bg-[#EBF4D3]">
        <PlantPhoto
          src={plant.image}
          alt={`Foto ${plant.name}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/92 px-3 py-1 text-[11px] font-medium text-[#2E4A32] backdrop-blur">
          {plant.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-[#1F2A24]">
              {plant.name}
            </h3>
            <p className="text-xs italic text-[#7C9C3C]">
              {plant.scientificName}
            </p>
          </div>
          <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3F6EC] text-[#4B6B00] transition group-hover:bg-[#E7F2D4]">
            <ArrowUpRight aria-hidden="true" size={16} />
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#6B746D]">
          {plant.description}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl bg-[#F7F7F2] p-4">
          <Stat label="Suhu ideal" value={`${plant.tempMin}–${plant.tempMax} °C`} />
          <Stat
            label="Kelembapan"
            value={`${plant.humidityMin}–${plant.humidityMax}%`}
          />
          <Stat label="Kebutuhan air" value={plant.water} />
          <Stat label="Kebutuhan cahaya" value={plant.light} />
        </dl>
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
