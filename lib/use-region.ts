"use client";

import { useEffect, useState } from "react";
import type { User } from "@/lib/api";
import {
  fetchDistricts,
  fetchProvinces,
  fetchRegencies,
  fetchVillages,
  type WilayahOption,
} from "@/lib/wilayah";

export type RegionName = {
  province: string | null;
  regency: string | null;
  district: string | null;
  village: string | null;
};

const cache = new Map<string, WilayahOption[]>();

async function load(key: string, fetcher: () => Promise<WilayahOption[]>) {
  const cached = cache.get(key);
  if (cached) return cached;
  const list = await fetcher();
  cache.set(key, list);
  return list;
}

export function useRegionName(user: User | null) {
  const [region, setRegion] = useState<RegionName | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;

    async function resolveRegion() {
      if (!user) {
        setRegion(null);
        return;
      }

      setLoading(true);

      try {
        const [provinces, regencies, districts, villages] = await Promise.all([
          load("provinces", fetchProvinces),
          load(`regencies:${user.province_id}`, () =>
            fetchRegencies(user.province_id),
          ),
          load(`districts:${user.regency_id}`, () =>
            fetchDistricts(user.regency_id),
          ),
          load(`villages:${user.district_id}`, () =>
            fetchVillages(user.district_id),
          ),
        ]);

        const province =
          provinces.find((item) => item.id === user.province_id)?.name ?? null;
        const regency =
          regencies.find((item) => item.id === user.regency_id)?.name ?? null;
        const district =
          districts.find((item) => item.id === user.district_id)?.name ?? null;
        const village =
          villages.find((item) => item.id === user.village_id)?.name ?? null;

        if (alive) setRegion({ province, regency, district, village });
      } catch {
        if (alive) setRegion(null);
      } finally {
        if (alive) setLoading(false);
      }
    }

    void resolveRegion();

    return () => {
      alive = false;
    };
  }, [user]);

  return { region, loading };
}
