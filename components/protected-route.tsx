"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/use-session";
import { AppMotion } from "@/components/app-3d/app-motion";

/**
 * Penjaga rute terproteksi. Dipasang di layout supaya seluruh halaman turunan
 * (termasuk detail tanaman) ikut teralihkan begitu cookie sesi hilang, bukan
 * hanya halaman yang memasang efeknya sendiri.
 */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, status } = useSession();

  useEffect(() => {
    // Saat server tidak bisa dihubungi, jangan anggap sesi berakhir.
    if (loading || user || status === "error") return;

    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, status, pathname, router]);

  return <AppMotion>{children}</AppMotion>;
}
