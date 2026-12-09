export type HomeRecommendation = {
  rank: number;
  slug: string;
  name: string;
  description: string;
  tempIdeal: [number, number];
  humidityIdeal: [number, number];
  land: string;
};

/**
 * Kurasi tanaman untuk ringkasan Home.
 *
 * Slug harus sama dengan entri di `lib/plants.ts` supaya kartu bisa membuka
 * halaman detail /tanaman/[slug]. Nilai cuaca di kartu telemetry tetap diambil
 * langsung dari BMKG.
 */
export const homeRecommendations: HomeRecommendation[] = [
  {
    rank: 1,
    slug: "kangkung",
    name: "Kangkung",
    description:
      "Sayuran daun cepat panen yang cocok di suhu hangat dan tanah lembap.",
    tempIdeal: [24, 32],
    humidityIdeal: [60, 85],
    land: "Dataran Rendah",
  },
  {
    rank: 2,
    slug: "cabai",
    name: "Cabai",
    description:
      "Menyukai area terbuka dan hangat, permintaannya stabil sepanjang tahun.",
    tempIdeal: [21, 30],
    humidityIdeal: [60, 80],
    land: "Dataran Menengah",
  },
  {
    rank: 3,
    slug: "tomat",
    name: "Tomat",
    description:
      "Butuh matahari penuh dan pengairan teratur di dataran menengah.",
    tempIdeal: [20, 29],
    humidityIdeal: [60, 75],
    land: "Dataran Menengah",
  },
  {
    rank: 4,
    slug: "pakcoy",
    name: "Pakcoy",
    description:
      "Sayuran daun renyah yang cepat panen dan cocok untuk rotasi tanam.",
    tempIdeal: [18, 28],
    humidityIdeal: [60, 80],
    land: "Dataran Menengah",
  },
];

export const HOME_TOTAL_COMMODITIES = 6;
