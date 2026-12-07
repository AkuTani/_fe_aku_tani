import { demoPlants } from "@/lib/plants";

export type KatalogTanaman = {
  slug: string;
  name: string;
  scientificName: string;
  description: string;
  image: string;
  score: number;
  temp: string;
  humidity: string;
  rain: string;
  aliases: string[];
};

/**
 * Foto lokal dari folder `public/`.
 * Tanaman yang belum punya foto dibiarkan kosong agar `PlantPhoto`
 * menampilkan placeholder gradient.
 */
const photos: Record<string, string> = {
  kangkung: "/_kangkung.jpg",
  cabai: "/_cabai.jpg",
  pakcoy: "/Pakcoy.webp",
};

/** Skor kecocokan lahan (statis, nanti bisa diganti data API). */
const scores: Record<string, number> = {
  kangkung: 96,
  cabai: 94,
  pakcoy: 92,
  tomat: 88,
  selada: 85,
  kemangi: 78,
};

const rainByWater: Record<string, string> = {
  Tinggi: "2–4 mm",
  Sedang: "1–3 mm",
  "Rendah–sedang": "0,5–2 mm",
};

export const katalogTanaman: KatalogTanaman[] = demoPlants.map((plant) => ({
  slug: plant.slug,
  name: plant.name,
  scientificName: plant.scientificName,
  description: plant.description,
  image: photos[plant.slug] ?? "",
  score: scores[plant.slug] ?? 80,
  temp: `${plant.tempMin}–${plant.tempMax}°C`,
  humidity: `${plant.humidityMin}–${plant.humidityMax}%`,
  rain: rainByWater[plant.water] ?? "1–3 mm",
  aliases: plant.aliases,
}));

const normalize = (value: string) => value.trim().toLowerCase();

export function filterKatalogTanaman(query: string): KatalogTanaman[] {
  const keyword = normalize(query);
  if (!keyword) return katalogTanaman;

  return katalogTanaman.filter((plant) => {
    const haystack = [
      plant.name,
      plant.scientificName,
      plant.description,
      ...plant.aliases,
    ]
      .map(normalize)
      .join(" ");

    return haystack.includes(keyword);
  });
}
