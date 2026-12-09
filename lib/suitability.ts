/**
 * Perhitungan kecocokan tanaman terhadap kondisi iklim terkini.
 *
 * Logika ini mencerminkan `plant-suitability.ts` di backend agar kartu katalog
 * dan halaman detail memberi kesimpulan yang sama. Bedanya, di sini nilai
 * diubah menjadi persen berbobot supaya bisa dipakai sebagai badge kartu,
 * dan check yang datanya kosong ditandai `skipped` (bukan dianggap gagal).
 */

export type RainTolerance = "NONE" | "LIGHT" | "MODERATE" | "HEAVY";

export type SuitabilityField =
  | "temperature"
  | "humidity"
  | "wind"
  | "rain"
  | "month";

export type SuitabilityStatus = "pass" | "fail" | "skipped";

export type SuitabilityCheck = {
  field: SuitabilityField;
  status: SuitabilityStatus;
  reason: string;
};

export type SuitabilitySlot = {
  temp: number;
  humidity: number;
  wind: number;
  rain: RainTolerance;
  description: string;
};

export type PlantProfile = {
  temp_min_c: number | null;
  temp_max_c: number | null;
  humidity_min_pct: number | null;
  humidity_max_pct: number | null;
  wind_max_kmh: number | null;
  rain_tolerance: RainTolerance | null;
  suitable_months: string | null;
};

export type SuitabilityVerdict = "suitable" | "not_suitable" | "limited";

export type SuitabilityResult = {
  /** 0–100, atau null bila tidak ada check yang bisa dinilai. */
  score: number | null;
  verdict: SuitabilityVerdict;
  /** True bila suhu, kelembapan, hujan, dan bulan semuanya punya data. */
  complete: boolean;
  checks: SuitabilityCheck[];
};

const WEIGHTS: Record<SuitabilityField, number> = {
  temperature: 30,
  humidity: 25,
  rain: 20,
  wind: 15,
  month: 10,
};

const CORE_FIELDS: SuitabilityField[] = [
  "temperature",
  "humidity",
  "rain",
  "month",
];

/** Sama dengan backend: maksimal 25% slot boleh di luar rentang. */
const OUTSIDE_TOLERANCE = 0.25;

const RAIN_RANK: Record<RainTolerance, number> = {
  NONE: 0,
  LIGHT: 1,
  MODERATE: 2,
  HEAVY: 3,
};

export const RAIN_LABEL: Record<RainTolerance, string> = {
  NONE: "Kering",
  LIGHT: "Ringan",
  MODERATE: "Sedang",
  HEAVY: "Tinggi",
};

export function evaluateSuitability(
  plant: PlantProfile,
  slots: SuitabilitySlot[],
  localMonth: number,
): SuitabilityResult {
  if (slots.length === 0) {
    return {
      score: null,
      verdict: "limited",
      complete: false,
      checks: [
        skipped("temperature", "Prakiraan cuaca belum tersedia"),
        skipped("humidity", "Prakiraan cuaca belum tersedia"),
        skipped("wind", "Prakiraan cuaca belum tersedia"),
        skipped("rain", "Prakiraan cuaca belum tersedia"),
        skipped("month", "Prakiraan cuaca belum tersedia"),
      ],
    };
  }

  const checks: SuitabilityCheck[] = [
    temperatureCheck(plant, slots),
    humidityCheck(plant, slots),
    windCheck(plant, slots),
    rainCheck(plant, slots),
    monthCheck(plant, localMonth),
  ];

  let earned = 0;
  let judged = 0;

  for (const check of checks) {
    if (check.status === "skipped") continue;
    const weight = WEIGHTS[check.field];
    judged += weight;
    if (check.status === "pass") earned += weight;
  }

  // Persen baru bermakna bila suhu dan kelembapan sama-sama punya data.
  const hasWeatherCore = ["temperature", "humidity"].every(
    (field) =>
      checks.find((check) => check.field === field)?.status !== "skipped",
  );
  const score =
    judged === 0 || !hasWeatherCore
      ? null
      : Math.round((earned / judged) * 100);
  const complete = CORE_FIELDS.every(
    (field) => checks.find((check) => check.field === field)?.status !== "skipped",
  );
  const judgedChecks = checks.filter((check) => check.status !== "skipped");

  return {
    score,
    complete,
    verdict: !complete
      ? "limited"
      : judgedChecks.every((check) => check.status === "pass")
        ? "suitable"
        : "not_suitable",
    checks,
  };
}

/** Ubah deskripsi & curah hujan BMKG menjadi level toleransi hujan. */
export function rainFromWeather(
  description: string,
  precipitation?: number | null,
): RainTolerance {
  const base = rainFromDescription(description);
  if (precipitation == null || precipitation <= 0) return base;
  if (precipitation >= 8) return "HEAVY";
  if (precipitation >= 4 && RAIN_RANK[base] < RAIN_RANK.MODERATE) {
    return "MODERATE";
  }
  if (precipitation >= 0.5 && base === "NONE") return "LIGHT";
  return base;
}

function rainFromDescription(description: string): RainTolerance {
  const text = description.toLowerCase();
  if (
    text.includes("lebat") ||
    text.includes("petir") ||
    text.includes("ekstrem")
  ) {
    return "HEAVY";
  }
  if (text.includes("sedang")) return "MODERATE";
  if (text.includes("ringan") || text.includes("hujan")) return "LIGHT";
  return "NONE";
}

function temperatureCheck(
  plant: PlantProfile,
  slots: SuitabilitySlot[],
): SuitabilityCheck {
  const { temp_min_c: min, temp_max_c: max } = plant;
  if (min == null || max == null) {
    return skipped("temperature", "Rentang suhu tanaman belum ada");
  }

  const outside = slots.filter((slot) => slot.temp < min || slot.temp > max);
  if (outside.length / slots.length <= OUTSIDE_TOLERANCE) {
    return pass(
      "temperature",
      `${range(slots.map((slot) => slot.temp))}°C masih dalam ${min}–${max}°C`,
    );
  }
  return fail(
    "temperature",
    `Suhu ${range(slots.map((slot) => slot.temp))}°C di luar ${min}–${max}°C`,
  );
}

function humidityCheck(
  plant: PlantProfile,
  slots: SuitabilitySlot[],
): SuitabilityCheck {
  const { humidity_min_pct: min, humidity_max_pct: max } = plant;
  if (min == null || max == null) {
    return skipped("humidity", "Rentang kelembapan tanaman belum ada");
  }

  const outside = slots.filter(
    (slot) => slot.humidity < min || slot.humidity > max,
  );
  if (outside.length / slots.length <= OUTSIDE_TOLERANCE) {
    return pass(
      "humidity",
      `Kelembapan ${range(slots.map((slot) => slot.humidity))}% masih dalam ${min}–${max}%`,
    );
  }
  return fail(
    "humidity",
    `Kelembapan ${range(slots.map((slot) => slot.humidity))}% di luar ${min}–${max}%`,
  );
}

function windCheck(
  plant: PlantProfile,
  slots: SuitabilitySlot[],
): SuitabilityCheck {
  if (plant.wind_max_kmh == null) {
    return skipped("wind", "Batas angin tanaman belum ada");
  }

  const maxWind = Math.max(...slots.map((slot) => slot.wind));
  if (maxWind <= plant.wind_max_kmh) {
    return pass(
      "wind",
      `Angin maksimum ${maxWind} km/jam tidak melebihi ${plant.wind_max_kmh} km/jam`,
    );
  }
  return fail(
    "wind",
    `Angin maksimum ${maxWind} km/jam melebihi ${plant.wind_max_kmh} km/jam`,
  );
}

function rainCheck(
  plant: PlantProfile,
  slots: SuitabilitySlot[],
): SuitabilityCheck {
  if (plant.rain_tolerance == null) {
    return skipped("rain", "Toleransi hujan tanaman belum ada");
  }

  const worst = slots.reduce((current, slot) =>
    RAIN_RANK[slot.rain] > RAIN_RANK[current.rain] ? slot : current,
  );
  if (RAIN_RANK[worst.rain] <= RAIN_RANK[plant.rain_tolerance]) {
    return pass(
      "rain",
      `Hujan ${RAIN_LABEL[worst.rain].toLowerCase()} masih dalam toleransi`,
    );
  }
  return fail(
    "rain",
    `Hujan ${RAIN_LABEL[worst.rain].toLowerCase()} melebihi toleransi ${RAIN_LABEL[plant.rain_tolerance].toLowerCase()}`,
  );
}

function monthCheck(
  plant: PlantProfile,
  localMonth: number,
): SuitabilityCheck {
  const months = monthsOf(plant.suitable_months);
  if (months.length === 0) {
    return skipped("month", "Bulan tanam belum ada");
  }

  if (months.includes(localMonth)) {
    return {
      field: "month",
      status: "pass",
      reason: `Bulan ${localMonth} ada di daftar bulan tanam`,
    };
  }
  return {
    field: "month",
    status: "fail",
    reason: `Bulan ${localMonth} tidak ada di daftar bulan tanam`,
  };
}

function pass(
  field: SuitabilityField,
  reason: string,
): SuitabilityCheck {
  return { field, status: "pass", reason };
}

function fail(
  field: SuitabilityField,
  reason: string,
): SuitabilityCheck {
  return { field, status: "fail", reason };
}

function skipped(
  field: SuitabilityField,
  reason: string,
): SuitabilityCheck {
  return { field, status: "skipped", reason };
}

function monthsOf(value: string | null): number[] {
  if (!value) return [];

  return [
    ...new Set(
      value
        .split(",")
        .map((part) => Number(part.trim()))
        .filter(
          (month) =>
            Number.isInteger(month) && month >= 1 && month <= 12,
        ),
    ),
  ];
}

function range(values: number[]): string {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? String(min) : `${min}–${max}`;
}
