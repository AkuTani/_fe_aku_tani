export type HomeRecommendation = {
  rank: number;
  name: string;
  score: number;
  description: string;
  tempIdeal: [number, number];
  humidityIdeal: [number, number];
  land: string;
};

/**
 * Kurasi komoditas untuk ringkasan Home.
 *
 * Skor di sini adalah skor indikatif kurasi, bukan hasil model AI. Nilai cuaca
 * yang ditampilkan di kartu telemetry tetap diambil langsung dari BMKG.
 */
export const homeRecommendations: HomeRecommendation[] = [
  {
    rank: 1,
    name: "Kentang Granola",
    score: 96,
    description:
      "Suhu sejuk dan kelembapan stabil di dataran tinggi mendukung pembentukan umbi yang seragam.",
    tempIdeal: [16, 22],
    humidityIdeal: [70, 80],
    land: "Dataran Tinggi",
  },
  {
    rank: 2,
    name: "Stroberi Mencir",
    score: 91,
    description: "Cerah berawan optimal untuk fase pembungaan.",
    tempIdeal: [17, 24],
    humidityIdeal: [65, 80],
    land: "Dataran Tinggi",
  },
  {
    rank: 3,
    name: "Wortel Berastagi",
    score: 88,
    description: "Cocok di suhu sejuk 16–24°C dengan hujan ringan.",
    tempIdeal: [16, 24],
    humidityIdeal: [60, 75],
    land: "Dataran Tinggi",
  },
  {
    rank: 4,
    name: "Kubis Hijau",
    score: 85,
    description: "Kelembapan 70–85% dan angin 11 km/j mendukung.",
    tempIdeal: [15, 22],
    humidityIdeal: [70, 85],
    land: "Dataran Tinggi",
  },
];

export const HOME_TOTAL_COMMODITIES = 24;
