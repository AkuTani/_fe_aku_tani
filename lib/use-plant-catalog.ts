"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getPlants, getWeatherWindow, type WeatherWindow } from "@/lib/api";
import {
  buildCatalog,
  demoCatalog,
  type KatalogEntry,
  type KatalogTanaman,
} from "@/lib/katalog-tanaman";
import { evaluateSuitability } from "@/lib/suitability";

export type PlantCatalogState = {
  plants: KatalogTanaman[];
  weather: WeatherWindow | null;
  loading: boolean;
  weatherError: boolean;
  /** True saat katalog server gagal dan tanaman contoh dipakai. */
  fallback: boolean;
  retry: () => void;
};

export function usePlantCatalog(adm4?: string): PlantCatalogState {
  const [entries, setEntries] = useState<KatalogEntry[] | null>(null);
  const [weather, setWeather] = useState<WeatherWindow | null>(null);
  const [loading, setLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!adm4) return;

    const target = adm4;
    let alive = true;

    async function load() {
      setLoading(true);
      setWeatherError(false);

      const [plants, weatherResult] = await Promise.allSettled([
        getPlants(),
        getWeatherWindow(target),
      ]);

      if (!alive) return;

      if (plants.status === "fulfilled") {
        // Katalog sepenuhnya dari server; kosong berarti memang belum ada data.
        setEntries(buildCatalog(plants.value));
        setFallback(false);
      } else {
        setEntries(demoCatalog());
        setFallback(true);
      }

      if (weatherResult.status === "fulfilled") {
        setWeather(weatherResult.value);
      } else {
        setWeather(null);
        setWeatherError(true);
      }

      setLoading(false);
    }

    void load();

    return () => {
      alive = false;
    };
  }, [adm4, attempt]);

  const plants = useMemo(() => {
    if (!entries) return [];

    const month = weather?.localMonth ?? new Date().getMonth() + 1;

    return entries.map<KatalogTanaman>((entry) => {
      const result = weather
        ? evaluateSuitability(entry.profile, weather.slots, month)
        : null;

      return {
        ...entry,
        score: result?.score ?? null,
        verdict: result?.verdict ?? "limited",
        checks: result?.checks ?? [],
      };
    });
  }, [entries, weather]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return {
    plants,
    weather,
    loading,
    weatherError,
    fallback,
    retry,
  };
}
