"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getProfile, type User } from "@/lib/api";

export type SessionStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

export function useSession() {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<SessionStatus>("loading");

  // `refresh` tetap dipertahankan karena halaman profil memakainya setelah
  // menyimpan perubahan (fitur patch profil dari main).
  const refresh = useCallback(async () => {
    try {
      const profile = await getProfile();
      setUser(profile);
      setStatus("authenticated");
      return profile;
    } catch (error) {
      setUser(null);
      setStatus(
        error instanceof ApiError && error.status === 401
          ? "unauthenticated"
          : "error",
      );
      return null;
    }
  }, []);

  useEffect(() => {
    let alive = true;

    getProfile()
      .then((profile) => {
        if (!alive) return;
        setUser(profile);
        setStatus("authenticated");
      })
      .catch((error) => {
        if (!alive) return;
        setUser(null);
        setStatus(
          error instanceof ApiError && error.status === 401
            ? "unauthenticated"
            : "error",
        );
      });

    return () => {
      alive = false;
    };
  }, []);

  return { user, status, loading: status === "loading", refresh };
}
