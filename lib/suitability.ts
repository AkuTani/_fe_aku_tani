export type RainTolerance = "NONE" | "LIGHT" | "MODERATE" | "HEAVY";

export type SuitabilityField =
  | "temperature"
  | "humidity"
  | "wind"
  | "rain"
  | "light"
  | "month";

export type SuitabilityStatus = "pass" | "warn" | "fail" | "skipped";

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
  light_need?: string | null;
  suitable_months: string | null;
  source_refs?: unknown;
};

export type SuitabilityVerdict = "suitable" | "not_suitable" | "limited";

export type SuitabilityResult = {
  score: number | null;
  verdict: SuitabilityVerdict;
  complete: boolean;
  checks: SuitabilityCheck[];
};

const WEIGHTS: Record<SuitabilityField, number> = {
  temperature: 30,
  humidity: 25,
  rain: 20,
  wind: 15,
  light: 10,
  month: 10,
};

const OUTSIDE_TOLERANCE = 0.25;

const RAIN_RANK: Record<RainTolerance, number> = {
  NONE: 0,
  LIGHT: 1,
  MODERATE: 2,
  HEAVY: 3,
};

const LIGHT_RANK = {
  FULL_SUN: 2,
  PARTIAL_SHADE: 1,
  SHADE: 0,
} as const;

type SourceRefsShape = {
  values?: {
    temp_absolute_min_c?: { value?: number };
    temp_absolute_max_c?: { value?: number };
  };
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
        skipped("light", "Prakiraan cuaca belum tersedia"),
        skipped("humidity", "Prakiraan cuaca belum tersedia"),
        skipped("wind", "Prakiraan cuaca belum tersedia"),
        skipped("rain", "Prakiraan cuaca belum tersedia"),
        skipped("month", "Prakiraan cuaca belum tersedia"),
      ],
    };
  }

  const checks: SuitabilityCheck[] = [
    temperatureCheck(plant, slots),
    lightCheck(plant, slots),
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
    if (check.status === "warn") earned += weight * 0.5;
  }

  const hasTemperature =
    checks.find((check) => check.field === "temperature")?.status !==
    "skipped";
  const failed = checks.some((check) => check.status === "fail");
  const score =
    judged === 0 || !hasTemperature
      ? null
      : Math.round((earned / judged) * 100);

  return {
    score,
    complete: hasTemperature,
    verdict: !hasTemperature
      ? "limited"
      : failed
        ? "not_suitable"
        : "suitable",
    checks,
  };
}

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
  const absolute = absoluteTemperatureRange(plant);

  if (min == null || max == null || min >= max) {
    if (!absolute) {
      return skipped("temperature", "Rentang suhu tanaman belum ada");
    }

    const outside = slots.filter(
      (slot) => slot.temp < absolute.min || slot.temp > absolute.max,
    );

    if (outside.length === 0) {
      return pass(
        "temperature",
        `${range(slots.map((slot) => slot.temp))}°C masih dalam batas absolut ${absolute.min}–${absolute.max}°C`,
      );
    }

    return fail(
      "temperature",
      `Suhu ${range(slots.map((slot) => slot.temp))}°C di luar batas absolut ${absolute.min}–${absolute.max}°C`,
    );
  }

  if (absolute) {
    const outsideAbsolute = slots.filter(
      (slot) => slot.temp < absolute.min || slot.temp > absolute.max,
    );

    if (outsideAbsolute.length > 0) {
      return fail(
        "temperature",
        `Suhu ${range(slots.map((slot) => slot.temp))}°C di luar batas absolut ${absolute.min}–${absolute.max}°C`,
      );
    }
  }

  const outside = slots.filter((slot) => slot.temp < min || slot.temp > max);
  const ratio = outside.length / slots.length;

  if (ratio <= OUTSIDE_TOLERANCE) {
    return pass(
      "temperature",
      outside.length === 0
        ? `${range(slots.map((slot) => slot.temp))}°C masih dalam ${min}–${max}°C`
        : `${outside.length} dari ${slots.length} slot di luar optimal ${min}–${max}°C, masih dalam toleransi`,
    );
  }

  if (absolute) {
    return warn(
      "temperature",
      `${outside.length} dari ${slots.length} slot di luar optimal ${min}–${max}°C, tetapi masih dalam batas absolut ${absolute.min}–${absolute.max}°C`,
    );
  }

  return fail(
    "temperature",
    `Suhu ${range(slots.map((slot) => slot.temp))}°C di luar ${min}–${max}°C`,
  );
}

function lightCheck(
  plant: PlantProfile,
  slots: SuitabilitySlot[],
): SuitabilityCheck {
  const required = lightNeedRank(plant.light_need);

  if (required == null) {
    return skipped("light", "Kebutuhan cahaya tanaman belum ada");
  }

  const below = slots.filter(
    (slot) => weatherLightRank(slot.description) < required,
  ).length;
  const ratio = below / slots.length;

  if (ratio === 0) {
    return pass(
      "light",
      `Cuaca mendukung kebutuhan cahaya ${plant.light_need}`,
    );
  }

  if (ratio <= 0.5) {
    return pass(
      "light",
      `${below} dari ${slots.length} slot kurang cahaya, masih dalam toleransi`,
    );
  }

  return warn(
    "light",
    `${below} dari ${slots.length} slot kurang cahaya untuk kebutuhan ${plant.light_need}`,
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

function monthCheck(plant: PlantProfile, localMonth: number): SuitabilityCheck {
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

function pass(field: SuitabilityField, reason: string): SuitabilityCheck {
  return { field, status: "pass", reason };
}

function warn(field: SuitabilityField, reason: string): SuitabilityCheck {
  return { field, status: "warn", reason };
}

function fail(field: SuitabilityField, reason: string): SuitabilityCheck {
  return { field, status: "fail", reason };
}

function skipped(field: SuitabilityField, reason: string): SuitabilityCheck {
  return { field, status: "skipped", reason };
}

function absoluteTemperatureRange(
  plant: PlantProfile,
): { min: number; max: number } | null {
  const refs = plant.source_refs as SourceRefsShape | null | undefined;
  const min = refs?.values?.temp_absolute_min_c?.value;
  const max = refs?.values?.temp_absolute_max_c?.value;

  if (
    typeof min !== "number" ||
    typeof max !== "number" ||
    min >= max
  ) {
    return null;
  }

  return { min, max };
}

function lightNeedRank(value: string | null | undefined): number | null {
  if (value === "FULL_SUN") return LIGHT_RANK.FULL_SUN;
  if (value === "PARTIAL_SHADE") return LIGHT_RANK.PARTIAL_SHADE;
  if (value === "SHADE") return LIGHT_RANK.SHADE;
  return null;
}

function weatherLightRank(description: string): number {
  const text = description.toLowerCase();

  if (text.includes("mendung")) return 0;
  if (text.includes("hujan") || text.includes("petir")) return 0;
  if (text.includes("cerah")) return 2;
  if (text.includes("berawan")) return 1;

  return 1;
}

function monthsOf(value: string | null): number[] {
  if (!value) return [];

  return [
    ...new Set(
      value
        .split(",")
        .map((part) => Number(part.trim()))
        .filter(
          (month) => Number.isInteger(month) && month >= 1 && month <= 12,
        ),
    ),
  ];
}

function range(values: number[]): string {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? String(min) : `${min}–${max}`;
}
