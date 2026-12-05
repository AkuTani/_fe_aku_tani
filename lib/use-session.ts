"use client";

import { useEffect, useState } from "react";
import { ApiError, clearToken, getProfile, getToken, type User } from "@/lib/api";

export function useSession() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      return;
    }

    let alive = true;

    async function load() {
      setLoading(true);

      try {
        const profile = await getProfile();
        if (alive) setUser(profile);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          clearToken();
        }
      } finally {
        if (alive) setLoading(false);
      }
    }

    void load();

    return () => {
      alive = false;
    };
  }, []);

  return { user, loading };
}
